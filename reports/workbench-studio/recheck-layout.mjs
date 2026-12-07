import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('.',import.meta.url));
const browser=await chromium.launch({channel:'chrome'}),ctx=await browser.newContext({viewport:{width:1440,height:960},recordVideo:{dir,size:{width:1440,height:960}}}),page=await ctx.newPage();
try{
 await page.goto('http://127.0.0.1:5783/workbench/?project=signal&version=A');
 const base=page.getByRole('button',{name:'选这版继续抽'});if(await base.isEnabled())await base.click();
 const slider=page.getByRole('slider');await slider.focus();await slider.press('End');
 await page.getByRole('button',{name:'抽一个版本'}).click();
 const current=()=>page.locator('iframe').getAttribute('title');await expect.poll(current).not.toBe('可操作预览 A');const v=await current();
 const f=page.frameLocator('iframe');await f.locator('#message-title').waitFor();
 await expect.poll(()=>f.locator('.window-body').evaluate(el=>getComputedStyle(el).display)).toBe('grid');
 const dims=await f.locator('.window-body').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').map(parseFloat));expect(dims[1]).toBeGreaterThan(160);
 await f.getByRole('button',{name:'Close message'}).click();await f.locator('.reopen').click();await f.locator('#message-title').waitFor();await page.screenshot({path:dir+'06-columns-fixed.png'});
 await page.getByRole('button',{name:'选这版继续抽'}).click();await page.getByLabel('布局',{exact:true}).check();await slider.focus();await slider.press('Home');await slider.press('ArrowRight');await page.getByRole('button',{name:'抽一个版本'}).click();await expect.poll(current).not.toBe(v);
 await expect.poll(()=>f.locator('.window-body').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').map(parseFloat))).toEqual(dims);await page.screenshot({path:dir+'07-columns-locked.png'});
 await fs.writeFile(dir+'layout-recheck.json',JSON.stringify({parent:v,child:await current(),cols:dims,messageReopened:true,viewport:[1440,960]},null,2));
}finally{const vid=page.video();await ctx.close();await fs.rename(await vid.path(),dir+'layout-recheck.webm');await browser.close()}
