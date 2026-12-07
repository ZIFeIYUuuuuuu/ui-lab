import {runtime} from './runtime.mjs';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const stage=fs.mkdtempSync(path.resolve('.ui-lab-build-'));
const output=path.join(stage,'output');
const previous=path.join(stage,'previous');
function copy(dir,destination,include=()=>true){
  if(!fs.existsSync(dir))return;
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    if(entry.name.startsWith('.')||entry.name==='node_modules')continue;
    const source=path.join(dir,entry.name), target=path.join(destination,entry.name);
    if(entry.isDirectory())copy(source,target,include);
    else if(entry.isFile()&&include(source)){
      fs.mkdirSync(destination,{recursive:true});
      fs.copyFileSync(source,target);
    }
  }
}
try{
  const build=spawnSync(runtime,['node_modules/vite/bin/vite.js','build','--outDir',output],{stdio:'inherit'});
  if(build.status!==0)throw Error('Vite 构建失败：'+(build.error?.message||build.signal||build.status));
  fs.copyFileSync('README.md',path.join(output,'README.md'));
  for(const dir of ['website','catalog','libraries','schemas','reports'])copy(dir,path.join(output,dir));
  copy('knowledge',path.join(output,'knowledge'),file=>!file.endsWith('.html'));
  if(fs.existsSync('dist'))fs.renameSync('dist',previous);
  try{fs.renameSync(output,'dist')}catch(error){if(fs.existsSync(previous))fs.renameSync(previous,'dist');throw error}
  console.log('Static artifact includes rule articles, manifests, sources, library licenses and browser evidence.');
}finally{
  // Keep the last complete build recoverable if publishing and rollback both failed.
  if(fs.existsSync('dist')||!fs.existsSync(previous))fs.rmSync(stage,{recursive:true,force:true,maxRetries:3,retryDelay:150});
}
