import {chromium} from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:5783',dir='reports/workbench-application';
const browser=await chromium.launch({channel:'chrome'}),ctx=await browser.newContext({viewport:{width:1440,height:960},recordVideo:{dir,size:{width:1440,height:960}}});
const page=await ctx.newPage(),video=page.video();
const state=()=>fetch(base+'/api/studio/state?project=portrait').then(r=>r.json());
const read=async doc=>doc.locator('.portrait-card').first().evaluate(el=>{const c=getComputedStyle(el),img=getComputedStyle(el.querySelector('img')),cap=getComputedStyle(el.querySelector('span'));return {radius:c.borderRadius,padding:cap.padding,fontWeight:cap.fontWeight,color:cap.color,crop:[img.width,img.height,img.objectFit,img.objectPosition],image:el.querySelector('img').src}});
try{
await page.goto(base+'/workbench/?project=portrait&version=C');
await page.locator('button.version').filter({has:page.locator('b',{hasText:/^B$/})}).click();
const frame=page.frameLocator('iframe').last();
await frame.locator('.portrait-card').first().waitFor();
const b=await read(frame);
await page.getByRole('button',{name:'应用',exact:true}).click();
await page.screenshot({path:dir+'/selected.png'});
const btn=name=>page.getByRole('button',{name,exact:true});
const original=(await state()).jobs.find(j=>j.type==='apply'&&j.version==='B');
await btn('应用到项目').click();
await btn('应用到项目').click();
assert.equal((await state()).jobs.filter(j=>j.key===original.key).length,1);
await btn('重试').first().click();
await btn('取消任务').first().click();
await page.getByText('已取消',{exact:true}).first().waitFor();
const retry=(await state()).jobs.find(j=>j.retryOf===original.id);
assert.equal(retry.status,'cancelled');
fs.writeFileSync(dir+'/awaiting-codex.json',JSON.stringify({id:retry.id,b,original:original.id},null,2));
await btn('重开原页复查 ↗').or(page.getByRole('link',{name:'重开原页复查 ↗'})).first().waitFor({timeout:600000});
const route=(await state()).projects.find(p=>p.id==='portrait').route;
await page.goto(base+route);
await page.locator('.portrait-card').first().waitFor();
const applied=await read(page);
assert.deepEqual({...applied,color:b.color},b);assert.equal(applied.color,'rgb(87, 52, 136)');
assert.equal(await page.locator('.portrait-caption').nth(1).evaluate(e=>getComputedStyle(e).color),b.color);
await page.screenshot({path:dir+'/after.png'});
const motion=[];
for(const i of [0,1]){
await page.locator('.portrait-card').nth(i).click();
const photo=page.locator('.PhotoView__Photo').first();await photo.waitFor();
motion.push(await page.locator('.PhotoView__PhotoBox').evaluate(e=>[getComputedStyle(e).transitionDuration,...[...e.querySelectorAll('*')].map(el=>getComputedStyle(el).transitionDuration)]));
await page.waitForTimeout(400);await page.keyboard.press('Escape');await photo.waitFor({state:'detached'});
}
assert(motion[0].some(d=>d.includes('0.3s')));assert(motion[1].every(d=>!d.includes('0.3s')));
await page.goto(base+'/workbench/?project=portrait&version=B');
await btn('应用').click();await btn('确认复查完成').click();
await page.getByText('完成',{exact:true}).first().waitFor();
fs.writeFileSync(dir+'/reopen.json',JSON.stringify({selected:b,applied,motion,original:original.id,retry:retry.id,status:(await state()).jobs.find(j=>j.id===retry.id).status},null,2));
}finally{await ctx.close();await video.saveAs(dir+'/selected-to-host.webm');await browser.close()}
