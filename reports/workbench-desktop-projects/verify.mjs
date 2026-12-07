import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,expect} from '@playwright/test';
const output=fileURLToPath(new URL('.',import.meta.url));
const origin=process.env.STUDIO_URL||'http://127.0.0.1:5783';
const browser=await chromium.launch({channel:'chrome'});
const ctx=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:output,size:{width:1440,height:900}}});
const page=await ctx.newPage(),out={origin,viewport:{width:1440,height:900}};
const latest=async()=>await(await page.request.get(origin+'/api/project-library/status')).json();
const get=role=>page.getByRole('button',{name:role,exact:true});
async function importProject(host){
  await page.locator('#projects').getByRole('button',{name:/^ui-lab/}).click();
  await expect(page.locator('#root')).toHaveValue(process.cwd());
  if(host.startsWith('/')){
    await page.locator('#page').selectOption('');
    await page.locator('#address').fill(host);
  }else await page.locator('#page').selectOption(host);
  const next=page.waitForResponse(r=>r.url().endsWith('/api/project-library/open'));
  await get('导入并打开').click();const response=await next;expect(response.ok()).toBeTruthy();
  await page.waitForURL(/\/workbench\/studio\/\?project=/);
  const id=new URL(page.url()).searchParams.get('project');
  const entry=(await latest()).history.find(p=>p.id===id);
  expect(entry?.codexId).toBeTruthy();const receipt={id,route:entry.route,codexId:entry.codexId};
  const iframe=page.frameLocator('iframe').first();
  await expect(iframe.locator('style[data-studio-sheet="'+receipt.id+'"]')).toBeAttached();
  expect(ctx.pages().length).toBe(1);
  await page.reload();await expect(iframe.locator('style[data-studio-sheet="'+receipt.id+'"]')).toBeAttached();
  return receipt;
}
async function back(){
  const link=page.getByRole('navigation',{name:'工作工具'}).getByRole('link',{name:'项目库'});
  if(!await link.isVisible())await page.keyboard.press('Alt+a');
  await link.click();await expect(page).toHaveURL(/\/workbench\/projects\//);
}
try {
  await page.goto(origin+'/workbench/projects/');
  if((await latest()).phase==='online')await get('断开连接').click();
  await page.goto(origin+'/workbench/');
  await page.getByRole('navigation',{name:'主导航'}).getByRole('link',{name:/立即使用/}).click();
  await expect(page.locator('#status')).toContainText('已连接 Codex',{timeout:25000});
  const live=await latest(),desktop=JSON.parse(await fs.readFile(output+'desktop-list.json','utf8'));
  const real=live.projects.flatMap(p=>p.roots.map(directory=>({name:p.name,path:directory})));
  const sort=rows=>rows.map(p=>p.name+'|'+p.path).sort();
  expect(sort(real)).toEqual(sort(desktop));expect(live.pages.reduce((a,b)=>a+b,0)).toBe(live.projects.length);
  out.protocol={accountType:live.account,pageSizes:live.pages,projects:live.projects,desktopMatchByNameAndRoot:true};
  await page.screenshot({path:output+'library.png'});
  out.portrait=await importProject('portrait');
  await expect(page.frameLocator('iframe').first().locator('.portrait-card').first()).toBeVisible();
  await back();
  out.signal=await importProject('signal');
  await expect(page.frameLocator('iframe').first().locator('.message')).toBeVisible({timeout:18000});
  await page.screenshot({path:output+'signal.png'});await back();
  out.reader=await importProject('/archive/index.html');
  await expect(page.frameLocator('iframe').first().locator('#root')).not.toBeEmpty();
  await back();
  await get('断开连接').click();await expect(page.locator('#status')).toContainText('已断开');
  await expect(page.locator('#projects .row')).toHaveCount(0);
  await expect(page.locator('#history .card').filter({hasText:'MESSAGE'})).toBeVisible();
  out.disconnected=(await latest()).phase;
  await page.screenshot({path:output+'offline.png'});
  await get('连接 Codex').click();await expect(page.locator('#status')).toContainText('已连接',{timeout:25000});
  out.reconnected=(await latest()).pages;
  const item=page.locator('#history .card').filter({hasText:'MESSAGE'});
  await item.click();await expect(page).toHaveURL(/project=signal/);
  await expect(page.frameLocator('iframe').first().locator('.message')).toBeVisible({timeout:18000});
  out.recentNavigation=page.url();out.tabCount=ctx.pages().length;
} catch(e) {out.error=String(e);throw e;}
finally {await fs.writeFile(output+'results.json',JSON.stringify(out,null,2));const video=page.video();await ctx.close();await fs.rename(await video.path(),output+'projects.webm');await browser.close();}
