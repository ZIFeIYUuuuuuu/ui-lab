import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('.',import.meta.url));
const base=process.env.STUDIO_URL||'http://127.0.0.1:5173';
const browser=await chromium.launch({channel:'chrome'});
const contexts=[];
const results=[];
async function step(name,fn){try{const detail=await fn();results.push({name,pass:true,detail})}catch(e){results.push({name,pass:false,detail:e.message});throw e}finally{await fs.writeFile(dir+'results.json',JSON.stringify(results,null,2))}}
async function participant(width){
 const ctx=await browser.newContext({viewport:{width,height:920},recordVideo:{dir,size:{width,height:920}},permissions:['clipboard-read','clipboard-write']});contexts.push(ctx);
 const page=await ctx.newPage();
 await page.goto(base+'/workbench/?project=portrait&version=A');
 await page.getByRole('button',{name:'选元素',exact:true}).waitFor();
 return page;
}
const getPhoto=p=>p.frameLocator('iframe').locator('[data-studio-id="portrait-caption-motion"]');
const readClipboard=p=>p.evaluate(()=>navigator.clipboard.readText());
const note='走查 '+new Date().toISOString()+' · 保留 Grace Hopper 的现有照片裁切，图注在窄屏也要容易读。';
const reply='我在窄屏找到了同一张肖像，裁切保持一致。';
let a,b;
try{
 a=await participant(1440); b=await participant(970);
 await b.getByRole('button',{name:'宽屏 · 960'}).click();
 await step('两端光标与不同视口',async()=>{
   await getPhoto(a).hover();await getPhoto(b).hover();
   await expect(a.getByRole('button',{name:/邀请协作 · 2/})).toBeVisible();await expect(b.getByRole('button',{name:/邀请协作 · 2/})).toBeVisible();
   const markers=await Promise.all([a,b].map(async page=>{const marker=page.frameLocator('iframe').locator('.peer').first();await expect(marker).toHaveAttribute('data-target','[data-studio-id=portrait-caption-motion]');return marker.boundingBox();}));
   await a.screenshot({path:dir+'desktop-pointer.png'});await b.screenshot({path:dir+'narrow-pointer.png'});
   return {widths:[await a.locator('iframe').evaluate(x=>x.contentWindow.innerWidth),await b.locator('iframe').evaluate(x=>x.contentWindow.innerWidth)],markers};
 });
 await step('两端元素批注和回复',async()=>{
   await a.getByRole('button',{name:'留批注',exact:true}).click();await getPhoto(a).click();
   await a.getByPlaceholder('指出想修改的地方').fill(note);await a.getByRole('button',{name:'保存批注'}).click();
   await b.getByRole('button',{name:/^批注/}).click();
   const comment=b.locator('article').filter({hasText:note}).last();
   await comment.getByLabel('回复').fill(reply);await comment.getByRole('button',{name:'提交回复'}).click();
   await expect(a.locator('article').filter({hasText:note}).last()).toContainText(reply);
 });
 await step('刷新后定位与导出',async()=>{
   await a.reload();await a.getByRole('button',{name:/^批注/}).click();const comment=a.locator('article').filter({hasText:note}).last();
   await comment.getByRole('button',{name:'定位'}).click();await expect(a.frameLocator('iframe').locator('.ring')).toHaveAttribute('data-target','[data-studio-id=portrait-caption-motion]');await a.screenshot({path:dir+'relocated.png'});
   await comment.getByRole('button',{name:'复制',exact:true}).click();const one=JSON.parse(await readClipboard(a));expect(one.text).toBe(note);await fs.writeFile(dir+'comment.json',JSON.stringify(one,null,2));
   await a.getByRole('button',{name:'复制整批报告'}).click();const all=JSON.parse(await readClipboard(a));expect(all.comments.some(x=>x.id===one.id)).toBeTruthy();await fs.writeFile(dir+'discussion.json',JSON.stringify(all,null,2));
 });
}finally{
 for(const [index,ctx] of contexts.entries()){
   const v=ctx.pages()[0]?.video();await ctx.close();if(v)await fs.rename(await v.path(),dir+(index?'narrow':'desktop')+'.webm')
 }
 await browser.close()
}
