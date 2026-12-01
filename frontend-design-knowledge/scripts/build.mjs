import {runtime} from './runtime.mjs';
import {spawnSync} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';
const result=spawnSync(runtime,['node_modules/vite/bin/vite.js','build'],{stdio:'inherit'});if(result.status)process.exit(result.status);
function copy(src,dest,filter=()=>true){if(!fs.existsSync(src))return;for(const e of fs.readdirSync(src,{withFileTypes:true})){const from=path.join(src,e.name),to=path.join(dest,e.name);if(e.isDirectory())copy(from,to,filter);else if(filter(from)){fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to)}}}
fs.copyFileSync('README.md','dist/README.md');copy('website','dist/website');
copy('knowledge','dist/knowledge',p=>!p.endsWith('.html'));copy('catalog','dist/catalog');copy('libraries','dist/libraries');copy('schemas','dist/schemas');copy('reports','dist/reports');console.log('Static artifact includes rule articles, manifests, sources, library licenses and browser evidence.');
