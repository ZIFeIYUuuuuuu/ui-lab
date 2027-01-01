import fs from "node:fs";
import path from "node:path";
import {parse} from "@babel/parser";
import {transformWithEsbuild} from "vite";
import {splitWords} from "./classify.mjs";
const home=process.argv[2];
const folder=path.join(home,"sources/primer");
const root=path.join(folder,"src/packages/react/src");
const read=file=>fs.readFileSync(file,"utf8");
const spec={...JSON.parse(read(path.join(folder,"ref.json"))),license:"MIT",notes:"来自 GitHub Primer React 的官方组件文档。提取独立渲染函数，去除 Storybook 控制面板和 TypeScript 类型；使用发布包中的具名组件、配套样式和亮色设计令牌。"};
const files=fs.readdirSync(root,{recursive:true}).filter(file=>file.endsWith(".stories.tsx")&&!/\.dev\.|\.stress\.|testing|fixture|mocks?|deprecated|\/utils\//i.test(file)).sort();
const accepted=[],failed=[];
const exportsByName=new Map();
const experimentalNames=new Set();
for(const suffix of ["/experimental","/next",""]){
 const target="node_modules/@primer/react/dist"+suffix+"/index.js";
 if(!fs.existsSync(target))continue;
 for(const match of read(target).matchAll(/export\s*\{([^}]+)\}/g)){
  for(const part of match[1].split(",")){
    const name=part.trim().split(/\s+as\s+/).at(-1);
    if(name)exportsByName.set(name,"@primer/react"+suffix);
    if(name&&suffix==="/experimental")experimentalNames.add(name);
  }
 }
}
const irrelevant=/^(Small|Medium|Large|Disabled|Sizes?|Playground|Loading|Pending|Danger|Subtle|Outlined|Transparent|Full|Block|Wide|Narrow|Inset|WithIcon|WithoutIcon|Primary|Secondary|Warning|Inactive|Success|Error|Neutral|Variants?|WithLeadingVisual|WithTrailingVisual|WithoutLeadingVisual|WithCustomClassName|CustomClassName|WithCustomStyles|FullWidth|LongLabel|Hidden|ReadOnly|DefaultProps|Truncated|Accent|Compact|ExtraSmall|Description|CustomSize|Size(?:Large|Small|Medium)|TextWeight|Semantic|Bigger|Tight|ResponsiveSize|LabelOnly|IconOnly|WithIconOnly|VisuallyHiddenLabel|Bordered|Open|Closed|Color|WithColor)$/i;
const external=/\b(?:setTimeout|setInterval|alert|confirm|prompt|fetch|useMock|window\.open|document\.write)\s*\(|(?:^|[^a-z])(?:mock|stub|fixture|fake|storybook|playwright|msw|testing-library)\w*\b|(?:https?:\/\/|^\s*\/\/)|\b(?:navigator\.(?:clipboard|geolocation|mediaDevices)|window\.location|localStorage|sessionStorage|XMLHttpRequest)\b|on(?:Click|Select|Change)=\{[^=]{0,40}=>\s*(?:console\.log|\{\s*\})/im;
function usedNames(root){
 const names=new Set();
 function visit(node,parent,side){
  if(!node||typeof node!=="object")return;
  if(Array.isArray(node)){for(const item of node)visit(item,parent,side);return}
  if(node.type==="Identifier"||node.type==="JSXIdentifier"){
    if(side==="property"&&!parent.computed||side==="key"&&!parent.computed||side==="id"||parent?.type==="JSXAttribute"&&side==="name")return;
    names.add(node.name);return;
  }
  for(const [key,value]of Object.entries(node))if(!["loc","extra","start","end","leadingComments","trailingComments","innerComments"].includes(key))visit(value,node,key);
 }
 visit(root,null,"root");
 return names;
}
const categoryOverrides={ActionList:"data-list",ActionBar:"toolbar",ActionMenu:"popover-menu",AnchoredOverlay:"popover-menu",AriaAlert:"toast",AriaStatus:"toast",Autocomplete:"select",AvatarStack:"badge-avatar",Blankslate:"empty-loading",BranchName:"badge-avatar",CircleBadge:"badge-avatar",ConfirmationDialog:"dialog",CounterLabel:"badge-avatar",DataTable:"data-list",Details:"data-list",FilteredActionList:"command",Flash:"toast",FormControl:"input",Header:"navigation",Heading:"card",InlineMessage:"toast",IssueLabel:"badge-avatar",KeybindingHint:"toolbar",LabelGroup:"badge-avatar",LinkButton:"button",NavList:"navigation",Overlay:"popover-menu",PageHeader:"navigation",PageLayout:"navigation",Pagehead:"navigation",ScrollableRegion:"data-list",SegmentedControl:"toggle",SegmentedControlButton:"toggle",SelectPanel:"select",SkeletonAvatar:"empty-loading",SkeletonBox:"empty-loading",SkeletonText:"empty-loading",SplitPageLayout:"navigation",StateLabel:"badge-avatar",SubNav:"navigation",TabNav:"tabs",TextInputWithTokens:"input",ToggleSwitch:"toggle",TopicTag:"badge-avatar",TreeViewWithLeadingAction:"data-list",UnderlineNav:"navigation",UnderlinePanels:"tabs",useAnchoredPosition:"popover-menu",useFocusTrap:"dialog",useFocusZone:"navigation",useRovingTabIndex:"toolbar",useScrollAnchor:"navigation"};
function importsFor(names,imports,absolute,assets){
 const statements=new Map();
 for(const name of names){
    const found=imports.get(name);
    if(!found)continue;
    const {from,symbol}=found;
    if(/fixture|mock|storybook|test-|deprecated|test-utils|story-helpers/i.test(from))throw Error("docs-only import");
    let module=from;
    let binding=symbol;
    if(from.endsWith(".module.css")){
       const location=path.resolve(path.dirname(absolute),from);
       if(!location.startsWith(root+"/")||!fs.existsSync(location))throw Error("missing style");
       if(/url\(|@import/.test(read(location)))throw Error("style references other files");
       assets[path.basename(location)]=location;
       module="./"+path.basename(location);
    }else if(from.startsWith(".")){
       binding=symbol==="default"?name:symbol;
       if(!exportsByName.has(binding))throw Error("private symbol "+binding);
       const original=path.resolve(path.dirname(absolute),from);
       module=original.includes("/experimental")&&experimentalNames.has(binding)?"@primer/react/experimental":exportsByName.get(binding);
    }else if(!["react","react-dom","clsx","@tanstack/react-virtual","@primer/octicons-react","@primer/react"].includes(from)){
       throw Error("extra package "+module);
    }
    const state=statements.get(module)??{named:[],main:""};
    if(binding==="default")state.main=name;
    else if(binding==="*")state.main="* as "+name;
    else state.named.push(binding===name?name:binding+" as "+name);
    statements.set(module,state);
 }
 if(!names.has("React")||!imports.has("React")){
    const value=statements.get("react")??{named:[],main:""};
    if(!value.main)value.main="React";
    statements.set("react",value);
 }
 return Array.from(statements,([module,details])=>{
   const prefix=details.main?details.main+(details.named.length?", ":""):"";
   return "import "+prefix+(details.named.length?"{ "+details.named.join(", ")+" }":"")+' from "'+module+'";';
 }).join("\n");
}
for(const file of files){
 const absolute=path.join(root,file);
 const family=path.basename(file).split(".")[0];
 if(/^(Announce|AriaAlert|AriaStatus|Icons?|Octicon|Component|Hidden|ThemeProvider|timelineStoryHelpers|SkeletonBox|CircleBadge)$/.test(family))continue;
 const raw=read(absolute);
 const {code}=await transformWithEsbuild(raw,file,{jsx:"preserve",target:"es2022",legalComments:"inline"});
 const program=parse(code,{sourceType:"module",plugins:["jsx"]}).program;
 const imports=new Map(),helpers=new Map(),stories=[];
 const text=node=>code.slice(node.start,node.end);
 for(const node of program.body){
    if(node.type==="ImportDeclaration"){
      for(const piece of node.specifiers){
        imports.set(piece.local.name,{from:node.source.value,symbol:piece.imported?.name||(piece.type==="ImportDefaultSpecifier"?"default":"*")});
      }
    }
    const target=node.declaration||node;
    if(target.type==="FunctionDeclaration"||target.type==="ClassDeclaration")helpers.set(target.id.name,target);
    if(target.type!=="VariableDeclaration")continue;
    for(const decl of target.declarations){
      if(!decl.id?.name||!decl.init)continue;
      if(decl.init.type==="CallExpression"&&decl.init.callee?.property?.name==="story"){
         const first=decl.init.arguments[0];
         const object=first?.type==="ObjectExpression"?first:null;
         const demo=object?.properties.find(item=>item.key?.name==="render")?.value||first;
         const args=object?.properties.find(item=>item.key?.name==="args")?.value;
         if(demo&&["ArrowFunctionExpression","FunctionExpression"].includes(demo.type)&&(!demo.params.length||args))stories.push({detail:decl.id.name,demo,args});
      }else helpers.set(decl.id.name,target);
    }
 }
 for(const {detail,demo,args}of stories){
   const line=raw.split("export const "+detail).at(0).split("\n").length;
   const locator="packages/react/src/"+file+"#L"+line;
   try{
     if(irrelevant.test(detail)||/^(Disabled|WithDisabled|Size[A-Z]|WithCustomColor|WithCustomIcon|Playground|SimpleVariation|Style|Appearance|ColorScheme|CustomClass|LightMode|DarkMode)/.test(detail))throw Error("cosmetic");
     const assets={};
     const refs=new Set([...usedNames(demo),...(args?usedNames(args):[])]);
     const locals=new Set();
     for(const symbol of refs){
       if(!helpers.has(symbol))continue;
       const support=helpers.get(symbol);
       if(locals.has(support))continue;
       if(/\.meta\(|\.story\(|preview\./.test(text(support)))throw Error("Storybook context");
       locals.add(support);
       for(const dep of usedNames(support))refs.add(dep);
     }
     const extra=Array.from(locals).sort((a,b)=>a.start-b.start).map(text).join("\n");
     const source=[extra,text(demo),args?text(args):""].join("\n");
     if(external.test(source)||!/<[A-Za-z]/.test(text(demo)))throw Error("service or docs dependency");
     if(!refs.has("React"))refs.add("React");
     const header=importsFor(refs,imports,absolute,assets);
     const body=args?'const Story = '+text(demo)+';\nexport default function Example(){return <Story {...'+text(args)+'}/>;}':'const Example = '+text(demo)+';\nexport default Example;';
     const output=[header,extra,body].filter(Boolean).join("\n\n")+"\n";
     parse(output,{sourceType:"module",plugins:["jsx"]});
     const name=splitWords(family+" "+detail);
     const id=name.toLowerCase().replaceAll(" ","-");
     const scope=/DataTable|PageLayout|ActionMenu/.test(family)?"#specimen {position:relative;}":"";
     accepted.push({id,key:"primer",family,detail,name,code:output,file:locator,assets,css:scope,category:categoryOverrides[family],
       format:/Page|Layout|Table|Nav|SelectPanel|Timeline|Tree|DataTable/.test(family)?"canvas":undefined,
       url:"https://github.com/primer/react/blob/"+spec.sha+"/"+locator});
   }catch(error){failed.push([locator,error.message.split("\n")[0]])}
 }
}
const output=path.join(home,"pools","primer.json");
fs.writeFileSync(output,JSON.stringify({spec,accepted,failed}));
const reasons={};for(const [,reason]of failed)reasons[reason]=(reasons[reason]||0)+1;
console.log("Primer",files.length,"modules",accepted.length,"usable",Object.entries(reasons).sort((a,b)=>b[1]-a[1]).slice(0,12));
