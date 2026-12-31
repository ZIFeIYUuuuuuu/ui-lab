import fs from "node:fs";
import path from "node:path";
import {parse} from "@babel/parser";
import {splitWords} from "./classify.mjs";
const [home,...requested]=process.argv.slice(2);
const read=file=>fs.readFileSync(file,"utf8");
const keyOf=title=>splitWords(title).toLowerCase().replaceAll(" ","-");
const caps=slug=>slug.split(/[^a-zA-Z0-9]+/).map(word=>word.slice(0,1).toUpperCase()+word.slice(1)).join("");
const publicDocs={
 spectrum:{prefix:"sp",repository:"spectrum",base:"1st-gen/packages",license:"Apache-2.0",licenseFile:"LICENSE"},
 shoelace:{prefix:"sl",repository:"shoelace",base:"docs/pages/components",license:"MIT",licenseFile:"LICENSE.md"},
 webawesome:{prefix:"wa",repository:"shoelace2",base:"packages/webawesome/docs/docs/components",license:"MIT",licenseFile:"LICENSE.md"}
};
const ignored=/^(sizes?|disabled.*|read-?only|decorative|anatomy-only|appearance|variant[s]?|colors?|color schemes?|icon[s]?|placement|pill.*|custom icons?|orientation|horizontal|vertical|theme|styling|alignments?|clearable variants|states?|shape[s]?|styles?|customizing|custom styles?|without icons?|customizing the control box|trigger icons?|updating|height|adding icons?|invalid|label placement|suffix|prefix|size variants?|inline|shapes and sizes|static (?:black|white)|font(s| size)?|brand|light|dark|palette colors?|setting a width and height|visually hidden|colors and variants|filled|rounded|elevated|branded|text direction|dimensions|emphasized|setting the size|shadow|borderless|inverse|accessibility|accessible .*(?:label|name)s?|custom css|direction|rtl|no label|using icons?|no border|style overrides|no icon|heading level|hidden label|customizing icons|no padding|using html|no styling|color variants|options|deprecation|css parts?)$/i;
const avoid=/(?:\b(?:alert|confirm|prompt|fake|mock|stub|fixture|fetch|XMLHttpRequest|setTimeout|setInterval|localStorage|sessionStorage|customElements\.define|window\.open|navigator\.(?:geolocation|mediaDevices|clipboard))\b\s*\(|<iframe|<video|<audio|document\.write\(|window\.location|document\.location|https?:\/\/[^\s"']+\/.*\.(?:gif|webm|mp4|mp3)|\b(?:firebase|youtube)\b|\bimport\s*(?:\(|\{|['"]))/i;
const families={Sidenav:"SideNavigation",TopNav:"Nav",ColorField:"ColorPicker",Textfield:"TextField",Textbox:"TextField",Textarea:"Textarea",ProgressCircle:"ProgressRing",HelpText:"HelperText",SideNav:"SideNavigation",CheckboxGroup:"CheckboxGroup",CheckBox:"Checkbox",Combobox:"Combobox",RadioButton:"RadioButton",TabGroup:"TabGroup",SidenavItem:"SideNavigation"};
const categories={
 Animation:"shared-transition",AnimatedImage:"gallery",ImageComparer:"gallery",Comparison:"gallery",Lightbox:"gallery",Asset:"gallery",Thumbnail:"gallery",ActionMenu:"popover-menu",Overlay:"popover-menu",Popup:"popover-menu",Popover:"popover-menu",Toast:"toast",AlertBanner:"toast",Callout:"toast",FieldGroup:"input",OtpInput:"input",Dropzone:"input",DropZone:"input",ColorArea:"input",ColorSlider:"slider",ColorWheel:"input",ColorField:"input",ColorHandle:"input",Slider:"slider",Swatch:"select",Tray:"drawer",QRCode:"card",QrCode:"card",Coachmark:"tooltip",ContextualHelp:"tooltip",Tag:"badge-avatar",Tags:"badge-avatar",StatusLight:"badge-avatar",SplitView:"slider",NumberTicker:"signature-micro",ProgressCircle:"empty-loading",Meter:"empty-loading",CloseButton:"button",ClearButton:"button",Counter:"badge-avatar",RelativeTime:"data-list",FormatDate:"data-list",FormatBytes:"data-list",FormatNumber:"data-list",KnownDate:"data-list",Scroller:"navigation",SideMenu:"navigation",MenuItem:"popover-menu",Tooltip:"tooltip",Tab:"tabs",BreadcrumbItem:"navigation",TopNav:"navigation",Ambiance:"card",CodeHighlighter:"card",Markdown:"card",ButtonGroup:"button"
};
const modules=new Map();
const dependencies=Object.keys(JSON.parse(read('package.json')).dependencies);
for(const name of dependencies.filter(name=>name.startsWith("@spectrum-web-components/"))){
 const dir=path.join("node_modules",name);
 if(!fs.existsSync(dir))continue;
 for(const filename of fs.readdirSync(dir).filter(file=>/^sp-[\w-]+\.js$/.test(file)))modules.set(filename.slice(0,-3),name+"/"+filename);
}
function entryFor(tag,key){
 if(key==="spectrum"){
   const src=modules.get(tag)||(tag.startsWith("sp-icon-")?"@spectrum-web-components/icons-workflow/icons/"+tag+".js":"");
   return src&&fs.existsSync("node_modules/"+src)?src:null;
 }
 const name=tag.slice(3);
 const src=(key==="shoelace"?"@shoelace-style/shoelace":"@awesome.me/webawesome")+"/dist/components/"+name+"/"+name+".js";
 return fs.existsSync("node_modules/"+src)?src:null;
}
function cleanTitle(title){
 return title.replace(/!?(\[[^\]]*\])\([^)]*\)/g,"$1").replace(/[<>\[\]`#*]/g,"").replace(/&amp;/g,"and").replace(/\s+/g," ").trim();
}
function collect(key){
 const config=publicDocs[key];
 const folder=path.join(home,"sources",config.repository);
 const spec={...JSON.parse(read(path.join(folder,"ref.json"))),license:config.license,licenseFile:config.licenseFile};
 const root=path.join(folder,"src",config.base);
 const files=fs.readdirSync(root,{recursive:true}).filter(file=>key==="spectrum"?/^[^/]+\/README.md$/.test(file):/^[^/]+\.md$/.test(file)).sort();
 const accepted=[],failed=[];
 const sibling=new Set();
 if(key==="webawesome"){
   const file=path.join(home,"pools/shoelace.json");
   if(fs.existsSync(file))for(const row of JSON.parse(read(file)).accepted)sibling.add(row.id);
 }
 for(const relative of files){
   const component=relative.replace(/\/README\.md|\.md$/,"");
   const file=config.base+"/"+relative;
   const family=families[caps(component)]||caps(component);
   if(["Icon","VisuallyHidden","Include","Ambiance","AnimatedImage","Icons","IllustratedMessage","Iconset","IconsWorkflow","IconsUi","RandomContent"].includes(family))continue;
   const text=read(path.join(root,relative));
   for(const block of text.matchAll(/^\x60{3}html([^\n]*)\n([\s\S]*?)^\x60{3}/gm)){
     const [example,flags,contents]=block;
     const prefix=text.slice(0,block.index);
     const line=prefix.split("\n").length;
     const original=file+"#L"+line;
     const reject=reason=>failed.push([original,reason]);
     if(key==="webawesome"&&!flags.includes(".example")||key==="shoelace"&&!flags.includes("preview")||/\.anatomy|\.pro\b|no-demo/.test(flags))continue;
     const title=cleanTitle([...prefix.matchAll(/^#+[\s\t]+(.+)$/gm)].at(-1)?.[1]||"Overview");
     if(!title||title.length>69||ignored.test(title)||/\b(?:deprecated|deprecation|hidden|obsolete|brand only|locked|test|purely decorative|simulat|mock)\b/i.test(title)){reject("style or contextual only");continue}
     const detail=caps(title);
     const id=keyOf(family+" "+detail);
     if(!id||sibling.has(id)){reject("sibling library equivalent");continue}
     if(avoid.test(contents)||/\b(?:href|src|url|action|poster)\s*=\s*["'](?:https?:|\/\/|mailto:|javascript:)|\b(?:onload|onerror)\s*=|url\((?:["']?(?:https?:|\/\/))/.test(contents)){reject("remote or unsupported dependency");continue}
     const assets={};
     const scripts=[],styles=[];
     let missing=false;
     let markup=contents.replace(/<!--[\s\S]*?-->/g,"")
       .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi,(_,code)=>{scripts.push("{\n"+code.trim()+"\n}");return ""})
       .replace(/<style[^>]*>([\s\S]*?)<\/style>/gi,(_,code)=>{styles.push(code.trim());return ""})
       .replaceAll("/assets/examples/carousel/","./assets/carousel/").trim();
     if(!markup||/<script\b|<link\s|\$\{[a-zA-Z]/.test(markup)){reject("fragment");continue}
     const tags=[...new Set(Array.from(markup.matchAll(new RegExp("<("+config.prefix+"-[a-z0-9-]+)\\b","g")),match=>match[1]))];
     if(!tags.length||!tags.some(tag=>tag===config.prefix+"-"+component)&&!(["accordion","tab-group","tabs","radio-group","combobox","tag-group","tree","breadcrumbs","progress-bar"].includes(component))){reject("outside component");continue}
     for(const [,tag] of scripts.join("\n").matchAll(/createElement\(['"]((?:sp|sl|wa)-[a-z0-9-]+)['"]\)/g))if(!tags.includes(tag))tags.push(tag);
     const entries=tags.map(tag=>entryFor(tag,key));
     if(entries.some(src=>!src)){reject("unknown tag");continue}
     if(tags.length===1&&/(?:^|[- ])(?:appearance|value|label|size|css|help text|variants|classes|colors|icon|orientation|inline|text alignment|value formats|style override|slot|placeholder|without a label|custom label|setting a label|validation styles)\b/i.test(title)){reject("single cosmetic change");continue}
     let head="";
     if(key==="shoelace"){
       entries.unshift("@shoelace-style/shoelace/dist/themes/light.css");
       for(const [,icon]of markup.matchAll(/<sl-icon(?:-button)?\b[^>]*?\bname=["']([^"']+)["']/gi)){
         const src="node_modules/@shoelace-style/shoelace/dist/assets/icons/"+icon+".svg";
         if(!/^[\w-]+$/.test(icon)||!fs.existsSync(src)){missing=true;continue}
         assets["assets/icons/"+icon+".svg"]=path.resolve(src);
         assets["assets/icons/LICENSE"]=path.join(folder,"icons-license.txt");
         head='<script type="application/json" data-shoelace=".">{}</script>';
       }
       for(const [,photo]of markup.matchAll(/src="\.\/assets\/carousel\/([\w-]+\.jpg)"/g)){
         const src=path.join(folder,"website/assets/examples/carousel",photo);
         if(!fs.existsSync(src)){missing=true;continue}
         assets["assets/carousel/"+photo]=src;
       }
     }
     if(key==="webawesome"){
        entries.unshift("@awesome.me/webawesome/dist/styles/webawesome.css");
        markup=markup.replace(/\/assets\/images\/logos\/([a-z]+-avatar4x\.png)/g, (source,file)=>{
          const asset=path.join(folder,"website/logos",file);
          if(!fs.existsSync(asset))missing=true;
          assets["assets/"+file]=asset;
          return "./assets/"+file;
        });
        if(component==="code-highlighter"){
           head='<script type="application/json" data-webawesome=".">{}</script>';
           for(const [,syntax]of markup.matchAll(/language=["'](rust|yaml)["']/g)){
            const target="assets/grammars/"+syntax+".js";
            assets[target]=path.resolve("node_modules/@awesome.me/webawesome/dist/"+target);
            assets["assets/grammars/LICENSE"]=path.resolve("node_modules/@awesome.me/webawesome/dist/assets/grammars/LICENSE");
           }
        }
        if(/<wa-icon(?:\s|>)/.test(markup))missing=true;
     }
     if(key==="spectrum"){
       entries.unshift("@spectrum-web-components/theme/sp-theme.js","@spectrum-web-components/theme/theme-light.js","@spectrum-web-components/theme/scale-medium.js");
       markup='<sp-theme color="light" scale="medium" system="spectrum">'+markup+"</sp-theme>";
     }
     if(missing||/\b(?:src|poster)\s*=\s*["'](?!\.\/assets\/carousel|data:)|<img[^>]+srcset|<object\b|<!--|<slot\b|<template\b/i.test(markup)){reject("missing asset or unsupported slot");continue}
     const code=Array.from(new Set(entries),name=>'import "'+name+'";').concat(scripts).join("\n")+"\n";
     try{parse(code,{sourceType:"module"})}catch{reject("non-standalone script");continue}
     const selectors=key==="spectrum"?"#specimen>sp-theme":"#specimen";
     const css=[selectors+"{font:14px/1.5 -apple-system, BlinkMacSystemFont, sans-serif; color:#242529; max-width:100%; box-sizing:border-box;display:block;}",
       selectors+">*{max-width:100%;}","#specimen pre{white-space:pre-wrap;overflow-wrap:anywhere}",...styles].join("\n");
     const format=/color|overlay|split|table|dialog|tree|picker|accordion|toast|notification|group|tab|chart|layout/i.test(component)?"panel":undefined;
     accepted.push({id,file:original,name:splitWords(family)+" · "+title,key,family,detail,vanilla:true,head,markup,css,code,assets,format,category:categories[family],url:"https://github.com/"+spec.repo+"/blob/"+spec.sha+"/"+original});
   }
 }
 spec.notes=systemNote(key);
 const data={spec,accepted,failed};
 fs.writeFileSync(path.join(home,"pools",key+".json"),JSON.stringify(data));
 const counts={};for(const [,why]of failed)counts[why]=(counts[why]||0)+1;
 console.log(key,accepted.length,"independent contexts",new Set(accepted.map(item=>item.id)).size,"deduplicated headings",counts);
}
function systemNote(key){
 const labels={spectrum:"Adobe Spectrum Web Components 文档的独立示例，补入 Spectrum 主题与必要的单组件注册。",shoelace:"Shoelace 官方文档的公开示例。所需图标、主题及轮播照片在本地加载。",webawesome:"Web Awesome 开源组件文档的独立示例。与 Shoelace 同名同用途条目已合并筛选。"};
 return labels[key]+"原始交互和样式来自对应行号，剥离站点编辑器标记。";
}
for(const key of requested)collect(key);
