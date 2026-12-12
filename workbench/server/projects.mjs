import fs from 'node:fs';
import {nativePages} from '../native-pages.js';
import {randomUUID} from 'node:crypto';
import path from 'node:path';
import {writableHosts} from './writable-host.mjs';
import {registeredProjects} from './registration.mjs';

const unit='knowledge/principles/map-wxad-wxad-21';
export const root=process.cwd();
export function projects(){
  const entries=[
    {id:'terms',name:'UI Lab · 动效词库',route:nativePages.get('terms'),doc:'/workbench/terms/',file:'workbench/terms/workbench.css',source:'workbench/terms/index.html',area:'#detail',caption:'h2'},
    {id:'portrait',name:'Grace Hopper · 肖像图册',route:nativePages.get('portrait'),doc:'/#/knowledge/principle/map-wxad-wxad-21',file:unit+'/implementation/workbench.css',source:unit+'/implementation/Component.jsx',contextFiles:['workbench/portrait/index.html','workbench/portrait/portrait.css'],area:'.portrait-card',caption:'.portrait-caption'},
    {id:'signal',name:'Den of Wolves · MESSAGE',route:nativePages.get('signal'),doc:'/test_ui/README.txt',file:'test_ui/workbench.css',source:'test_ui/index.html',area:'.window-body',caption:'.content'}
  ];
  const dir='workbench/motion/results';
  for(const id of fs.existsSync(dir)?fs.readdirSync(dir):[]){
    const route=dir+'/'+id+'/index.html';
    if(!/^[a-f0-9-]{36}$/.test(id)||!fs.existsSync(route))continue;
    entries.push({id:'motion-'+id,name:'动效作品 · '+id.slice(0,8),route:'/'+route,doc:'/workbench/terms/',file:dir+'/'+id+'/workbench.css',source:route,area:'main',caption:'p'});
  }
  return [...entries,...registeredProjects(),...writableHosts()];
}
function checkedLocation(file) {
  const target=path.resolve(root,file);
  if (target.startsWith(root+path.sep))return target;
  const hosts=writableHosts();
  if (!hosts.some(p=>target===p.source || target===p.file || ['theme.css','theme.json','Design.md','Rules.md'].some(name=>target===path.join(p.assets,'design',name)))) throw Error('此文件位于已授权的宿主写入范围以外。');
  let existing=target;
  while(!fs.existsSync(existing))existing=path.dirname(existing);
  if(fs.realpathSync(existing)!==existing)throw Error('宿主路径已被重定向。');
  return target;
}
export const read=file=>fs.readFileSync(checkedLocation(file),'utf8');
export function write(file,value){
  const target=checkedLocation(file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  const tmp=target+'.'+randomUUID()+'.tmp';
  fs.writeFileSync(tmp,value,{flag:'wx'});
  try{fs.renameSync(tmp,target);}catch(e){fs.unlinkSync(tmp);throw e;}
}
