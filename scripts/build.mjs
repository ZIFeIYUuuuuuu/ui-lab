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
function copyPublicReports() {
  // Never walk reports/: workbench-* (including workbench-runs), task logs,
  // local audits and raw recordings share this tree with the public ledger.
  const files = new Set([
    'reports/component-interactions/index.html',
    'reports/component-interactions/ledger.json',
    'reports/component-interactions/desktop-journeys.json',
    'reports/component-interactions/narrow-journeys.json',
    'reports/component-interactions/comparison-journeys.json',
    'reports/component-similarity/index.html',
    'reports/component-similarity/syntax.json',
    'reports/component-similarity/origins.json',
    'reports/component-similarity/outlines.json',
    'reports/component-similarity/entry-comparison.png',
    'reports/quality-evolution/routes-independent-components-desktop.json',
    'reports/quality-evolution/routes-independent-components-mobile.json',
    'reports/quality-evolution/quality-acceptance-contract.md',
    'reports/quality-evolution/independent-acceptance-report.md',
    'reports/quality-evolution/final-100x-acceptance-report.md',
    'reports/remaining-acceptance.md',
  ]);
  const history = /^reports\/(?:phase-2-|remaining-)?evidence\/([a-z0-9-]+--[a-z0-9-]+)\/(?:results|recommended-trial|parameter-snapshot|(?:none|light|strong)-trajectory)\.json$/;
  const catalog = JSON.parse(fs.readFileSync('catalog/knowledge-index.json', 'utf8'));
  for (const { id, manifestPath } of catalog) {
    if (!manifestPath) continue;
    const unit = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    for (const { path: file } of unit.verificationEvidence ?? []) {
      if (history.exec(file)?.[1] === id.replace('/', '--')) files.add(file);
    }
  }
  for (const file of files) {
    if (fs.realpathSync(file) !== path.resolve(file)) throw Error('拒绝发布重定向的报告：' + file);
    const data = fs.readFileSync(file);
    if (!file.endsWith('.png') && /\/(?:Users|home|private\/var|tmp)\/|[a-z]:[\\/]+Users[\\/]+/i.test(data.toString())) {
      throw Error('发布报告含本机路径：' + file);
    }
    const target = path.join(output, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, data);
  }
}
try{
  const build=spawnSync(runtime,['node_modules/vite/bin/vite.js','build','--outDir',output],{stdio:'inherit'});
  if(build.status!==0)throw Error('Vite 构建失败：'+(build.error?.message||build.signal||build.status));
  fs.copyFileSync('README.md',path.join(output,'README.md'));
  for(const dir of ['website','catalog','schemas'])copy(dir,path.join(output,dir));
  // Raw npm metadata can include the installer's absolute tarball path.
  copy('libraries',path.join(output,'libraries'),file=>path.basename(file)!=='npm-metadata.json');
  copyPublicReports();
  copy('knowledge',path.join(output,'knowledge'),file=>!file.endsWith('.html'));
  if(fs.existsSync('dist'))fs.renameSync('dist',previous);
  try{fs.renameSync(output,'dist')}catch(error){if(fs.existsSync(previous))fs.renameSync(previous,'dist');throw error}
  console.log('Static artifact includes rule articles, manifests, sources, library licenses and browser evidence.');
}finally{
  // Keep the last complete build recoverable if publishing and rollback both failed.
  if(fs.existsSync('dist')||!fs.existsSync(previous))fs.rmSync(stage,{recursive:true,force:true,maxRetries:3,retryDelay:150});
}
