import fs from "node:fs";
import { parse } from "@babel/parser";

const ledger = JSON.parse(fs.readFileSync("reports/component-interactions/ledger.json"));
const modules = new Map();
function declaration(ref) {
  const [file,name] = ref.split("#");
  if (!modules.has(file)) {
    const tree = parse(fs.readFileSync(file,"utf8"), {sourceType:"module",plugins:["jsx"]});
    const named = new Map();
    for (const stmt of tree.program.body) {
      const d = stmt.declaration || stmt;
      for (const item of d.declarations || [d]) named.set(item.id?.name || "default",item);
    }
    modules.set(file,named);
  }
  const node = modules.get(file).get(name);
  if (!node) throw Error(ref);
  return node;
}
const ignored = new Set(["loc","start","end","extra","comments","leadingComments","trailingComments","innerComments","typeAnnotation","tokens"]);
function traverse(node,tokens) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) { for (const child of node) traverse(child,tokens); return; }
  if (!node.type) return;
  if (node.type === "JSXText" && !node.value.trim()) return;
  if (node.type === "JSXAttribute" && ["className","style","id","key","title","aria-label"].includes(node.name.name)) return;
  let tag = node.type;
  if (node.type === "JSXAttribute") tag += ":" + node.name.name;
  if (node.type === "JSXOpeningElement") {
    const name = node.name.name;
    tag += ":"+(typeof name==="string" && /^[a-z]/.test(name)?name:"Component");
  }
  if (node.operator) tag += ":"+node.operator;
  tokens.push(tag);
  for (const [k,child] of Object.entries(node)) if (!ignored.has(k)) traverse(child,tokens);
  tokens.push("/");
}
function grams(tokens) {
  const g=new Map();
  for (let i=0;i+5<=tokens.length;i++) {
    const key=tokens.slice(i,i+5).join(" ");
    g.set(key,(g.get(key)||0)+1);
  }
  return {g,n:Math.max(0,tokens.length-4)};
}
function signature(refs) {
  const result={g:new Map(),n:0};
  for(const ref of refs){
    const t=[];traverse(declaration(ref),t);
    const {g,n}=grams(t);
    for(const [k,v] of g) result.g.set(k,v+(result.g.get(k)||0));
    result.n+=n;
  }
  return result;
}
function dice(a,b){
  let common=0;
  const small=a.g.size<=b.g.size?a.g:b.g, big=small===a.g?b.g:a.g;
  for(const [k,n] of small)common+=Math.min(n,big.get(k)||0);
  return 2*common/(a.n+b.n);
}
const signatures=ledger.map(r=>{
  const refs=r.sources.filter(s=>!s.includes("/examples/")&&!s.includes("/shared/DemoTheme.") && (s===r.coreDeclaration || !s.startsWith(r.entry+"#Component") || r.coreDeclaration.startsWith(r.entry+"#")));
  return {core:signature([r.coreDeclaration]),reachable:signature(refs)};
});
const pairs=[];
for(let i=0;i<ledger.length;i++)for(let j=i+1;j<ledger.length;j++)pairs.push({a:i+1,b:j+1,core:dice(signatures[i].core,signatures[j].core),reachable:dice(signatures[i].reachable,signatures[j].reachable)});
fs.writeFileSync("reports/component-similarity/syntax.json",JSON.stringify(pairs));
