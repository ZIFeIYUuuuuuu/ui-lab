import {chromium, expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const base=process.env.STUDIO_URL||'http://127.0.0.1:5783';
const output=fileURLToPath(new URL('.',import.meta.url));
const browser=await chromium.launch({channel:'chrome'});
const context=await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write'],recordVideo:{dir:output}});
const page=await context.newPage();
const observations={};
const view=()=>page.frameLocator('iframe');
async function inspect(project){
 const response=await page.request.get(base+'/api/studio/state?project='+project);
 return response.json();
}
async function noteOn(project, selector, text){
 const version='A';
 await page.goto(base+'/workbench/?project='+project+'&version='+version);
 await view().locator(selector).waitFor();
 await page.getByRole('button',{name:'留批注',exact:true}).click();
 await view().locator(selector).click();
 await page.getByPlaceholder('指出想修改的地方').fill(text);
 await page.getByRole('button',{name:'保存批注'}).click();
 await expect(page.locator('article').filter({hasText:text})).toBeVisible();
 return (await inspect(project)).comments.find(c=>c.text===text);
}
const stamp=new Date().toISOString();
const named='同名元素走查 '+stamp;
let version;
try{
 const first=await noteOn('portrait','[data-studio-id=portrait-caption-motion]',named+' · 展开的一侧');
 const second=await noteOn('portrait','[data-studio-id=portrait-caption-instant]',named+' · 立即打开的一侧');
 expect(first.target.label).toBe(second.target.label);
 expect(first.target.selector).not.toBe(second.target.selector);
 const signal=await noteOn('signal','.titlebar h1',named+' · 保留 MESSAGE 标题');
 expect(signal.project).toBe('signal');
 expect((await inspect('signal')).comments.some(c=>c.id===first.id)).toBeFalsy();
 expect((await inspect('portrait')).comments.some(c=>c.id===signal.id)).toBeFalsy();
 observations.comments=[first,second,signal];
 await page.screenshot({path:output+'signal-review.png'});
 await page.goto(base+'/workbench/?project=portrait&version=A');
 await view().locator('[data-studio-id=portrait-caption-motion]').click({modifiers:['Alt']});
 const altPage=await expect.poll(()=>context.pages().length).toBe(2).then(()=>context.pages()[1]);
 await altPage.waitForLoadState('domcontentloaded');
 expect(altPage.url()).toContain('knowledge/principle/map-wxad-wxad-21');
 observations.optionDoc=altPage.url();
 await altPage.close();
 await page.getByRole('button',{name:'选元素',exact:true}).click();
 await view().locator('[data-studio-id=portrait-caption-motion]').click();
 await page.getByText('主题与手调',{exact:true}).click();
 await page.getByLabel('属性',{exact:true}).selectOption('font-size');
 await page.getByLabel('CSS 值').fill('21px');
 const saved=page.waitForResponse(r=>r.url().includes('/api/studio/tune')&&r.request().method()==='POST');
 await page.getByRole('button',{name:'保存手调版'}).click();
 const data=await (await saved).json();
 expect(data.id).toBeTruthy(); version=data.id;
 await expect(view().locator('[data-studio-id=portrait-caption-motion]')).toHaveCSS('font-size','21px');
 await page.screenshot({path:output+'comparison-theme.png'});
 await page.getByRole('button',{name:'复制 CSS'}).click();
 const css=await page.evaluate(()=>navigator.clipboard.readText());
 expect(css).toContain('21px');
 const rules=page.waitForResponse(r=>r.url().includes('/api/studio/rules')&&r.request().method()==='POST');
 await page.getByRole('button',{name:'导出设计约定'}).click();
 const {dir}=await (await rules).json();
 expect(await fs.readFile(dir+'/theme.css','utf8')).toBe(css);
 for(const file of ['Design.md','Rules.md','theme.json','theme.css'])await fs.copyFile(dir+'/'+file,output+file);
 const doc=await Promise.all([context.waitForEvent('page'),page.getByRole('link',{name:'组件文档'}).click()]).then(([p])=>p);
 await doc.waitForLoadState();observations.menuDoc=doc.url();await doc.close();
 const other=await Promise.all([context.waitForEvent('page'),page.getByRole('link',{name:'在另一页预览主题'}).click()]).then(([p])=>p);
 await expect(other.locator('[data-studio-id=portrait-caption-motion]')).toHaveCSS('font-size','21px');
 await other.screenshot({path:output+'recommended-theme.png'});
 observations.crossPage=other.url();
 observations.version=version;observations.fontSize='21px';observations.exported=dir;
 await other.locator('.portrait-card').click();
 await expect(other.locator('.PhotoView-Portal')).toBeVisible();await other.keyboard.press('Escape');await expect(other.locator('.PhotoView-Portal')).not.toBeVisible();
 observations.reopened=true;
 await other.close();
}catch(e){observations.error=String(e);throw e}finally{
 await fs.writeFile(output+'observations.json',JSON.stringify(observations,null,2));
 const video=page.video();await context.close();await fs.rename(await video.path(),output+'theme.webm');await browser.close();
}
