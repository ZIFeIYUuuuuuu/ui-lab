import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('.',import.meta.url)),browser=await chromium.launch({channel:'chrome'}),ctx=await browser.newContext({viewport:{width:1440,height:960},recordVideo:{dir,size:{width:1440,height:960}}}),page=await ctx.newPage();
const result={presets:[]},frame=page.frameLocator('iframe'),action=name=>page.getByRole('button',{name,exact:true}),state=async()=>await(await page.request.get('http://127.0.0.1:5783/api/studio/state?project=signal')).json();
async function clickPost(button,action){const res=page.waitForResponse(r=>r.url().endsWith('/api/studio/'+action)&&r.request().method()==='POST');await button.click();const response=await res,data=await response.json();if(!response.ok())throw Error(data.error);return data}
async function pick(sel){await action('选元素').click();await frame.locator(sel).click()}
try{
 await page.goto('http://127.0.0.1:5783/workbench/?project=signal&version=A');
 await page.getByText('更换起点',{exact:true}).click();result.basis=await clickPost(action('以当前原页为起点'),'baseCurrent');
 await page.getByText('主题与手调',{exact:true}).click();
 for(const [group,option,sel,prop] of [['typography','中英衬线','.window-body','font-family'],['color','墨绿','.window-body','color'],['surface','柔和','.window-body','border-radius'],['space','宽松','.window-body','padding'],['layout','横向','.window-body','flex-direction'],['icon','粗线','.motion svg','stroke-width'],['component','浮起面板','.window-body','box-shadow']]){
   await page.getByLabel('设计项',{exact:true}).selectOption(group);await action(option).click();
   const before=await frame.locator(sel).evaluate((el,p)=>getComputedStyle(el).getPropertyValue(p),prop);
   await action('在预览上试用').click();await expect.poll(()=>frame.locator('[data-theme-preview]').count()).toBe(1);
   const after=await frame.locator(sel).evaluate((el,p)=>getComputedStyle(el).getPropertyValue(p),prop);await page.screenshot({path:dir+group+'.png'});await action('结束试用').click();await expect.poll(()=>frame.locator('[data-theme-preview]').count()).toBe(0);
   result.presets.push({group,option,selector:sel,prop,before,after});
 }
 result.theme=await clickPost(action('保存浮起面板版'),'tune');await expect.poll(()=>page.locator('iframe').getAttribute('title')).toBe('可操作预览 '+result.theme.id);
 await pick('#message-body');await action('锁定此区域').click();await page.getByRole('slider').focus();await page.keyboard.press('Home');
 result.locked=await clickPost(action('抽一个版本'),'draw');expect(result.locked.protectedTargets[0].selector).toBe('#message-body');await clickPost(action('选这版继续抽'),'base');await page.reload();await page.getByRole('button',{name:/^解锁 · /}).waitFor();
 await pick('#message-body');await page.getByRole('slider').focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');
 const count=(await state()).versions.length;await action('抽一个版本').click();await expect(page.getByRole('status').filter({hasText:'重叠'})).toBeVisible();expect((await state()).versions.length).toBe(count);
 await page.screenshot({path:dir+'same-target-blocked.png'});
 await pick('#message-title');result.independent=await clickPost(action('抽一个版本'),'draw');expect(result.independent.parent).toBe(result.locked.id);expect(result.independent.protectedTargets[0].selector).toBe('#message-body');await page.screenshot({path:dir+'allowed.png'});
 await fs.writeFile(dir+'results.json',JSON.stringify(result,null,2));console.log(result.presets,result.locked.id,result.independent.id)
}finally{const v=page.video();await ctx.close();await fs.rename(await v.path(),dir+'theme-locks.webm');await browser.close()}
