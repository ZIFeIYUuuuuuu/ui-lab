import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
const base=process.env.QUALITY_URL||'http://127.0.0.1:5190';
const dir=process.env.QUALITY_MOTION_EVIDENCE||'reports/quality-evolution/evidence/baseline-motion';
const rows=JSON.parse(fs.readFileSync('catalog/knowledge-index.json'));
fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const samples={};
async function record(slug,variant,run,reducedMotion='no-preference'){
  const row=rows.find(x=>x.id.endsWith('/'+slug));
  const unit=JSON.parse(fs.readFileSync(row.manifestPath));
  const ctx=await browser.newContext({viewport:{width:860,height:690},reducedMotion,recordVideo:{dir}});
  const page=await ctx.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const key=slug+'--'+variant+(reducedMotion==='reduce'?'--reduced':'');
  try{
    await page.goto(base+'/'+unit[variant+'Examples'][0].path);
    const stage=page.locator('.stage-content');
    await stage.waitFor();
    await page.screenshot({path:path.join(dir,key+'--before.png')});
    const data=await run(page,stage);
    await page.screenshot({path:path.join(dir,key+'--after.png')});
    samples[key]={id:unit.id,status:'OBSERVED',errors,data};
  }catch(e){samples[key]={id:unit.id,status:'ERROR',errors,error:String(e)}}
  finally{const video=page.video();await ctx.close();await video.saveAs(path.join(dir,key+'.webm'));await video.delete()}
}
async function reverse(page,stage){
  const btn=stage.getByRole('button',{name:'反向切换'});
  const box=stage.locator('.fn-lab > div').nth(1).locator('div').first();
  const get=()=>box.evaluate(el=>({x:el.getBoundingClientRect().x,color:getComputedStyle(el).backgroundColor,properties:el.getAnimations().map(a=>a.transitionProperty||a.animationName)}));
  await stage.getByRole('checkbox').check();
  const initial=await get();
  await btn.click();
  await page.waitForTimeout(340);
  const beforeReverse=await get();
  await btn.click();
  const afterReverse=await get();
  await page.waitForTimeout(220);
  const duringReverse=await get();
  return {initial,beforeReverse,afterReverse,duringReverse,sampledJumpPx:Number((afterReverse.x-beforeReverse.x).toFixed(2))};
}
async function zoom(page,stage){
  const btn=stage.getByRole('button',{name:'查看肖像'}),img=stage.locator('img');
  await img.evaluate(el=>{el.dataset.originalMarker='yes'});
  const before=await img.boundingBox();
  await btn.click();await page.waitForTimeout(110);
  const during=await img.boundingBox();
  const after=await img.evaluate(el=>({sameImage:el.dataset.originalMarker==='yes',crop:getComputedStyle(el).objectPosition,transition:getComputedStyle(el).transitionProperty,buttonTransition:getComputedStyle(el.parentElement).transitionProperty}));
  await stage.getByRole('button',{name:'返回概览'}).click();
  return {before,during,after,ariaExpanded:await btn.getAttribute('aria-expanded')};
}
for(const variant of ['recommended','avoid']){
  await record('map-wxad-making-fluid-interfaces-3',variant,reverse);
  await record('map-emil-great-animations-7',variant,reverse);
  await record('map-wxad-wxad-21',variant,zoom);
  await record('map-wxad-wxad12-3',variant,zoom);
}
await record('map-wxad-making-fluid-interfaces-3','recommended',reverse,'reduce');
await browser.close();
fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify({conditions:{viewport:[860,690],browser:'local Chrome',input:'Playwright pointer',slowMotionBeforeReversalMs:340},samples},null,2)+'\n');
console.log(Object.fromEntries(Object.entries(samples).map(([k,v])=>[k,v.status==='ERROR'?v.error:v.data?.sampledJumpPx??v.data.after])));
