import {createServer} from 'vite';
import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
const dir='reports/workbench-desktop/reload',pid='local-3185ab0067c240a7',base='http://127.0.0.1:5798';
const server=await createServer({configFile:dir+'/config.mjs',server:{port:5798,strictPort:true,host:'127.0.0.1'}});await server.listen();
const browser=await chromium.launch({channel:'chrome'}),ctx=await browser.newContext({viewport:{width:1440,height:960},recordVideo:{dir}}),p=await ctx.newPage(),video=p.video(),state=async()=>(await ctx.request.get(base+'/api/studio/state?project='+pid)).json();
try{
await p.goto(base+'/workbench/studio/?project='+pid+'&version=A');const f=p.frameLocator('iframe').last();await f.locator('body').waitFor();await p.locator('.workspace-hint').click();
const h=f.locator('h1').first();await h.waitFor();await h.click();const panel=p.locator('.panel');await panel.getByRole('button',{name:'抽一个版本'}).click();await expect(p).toHaveURL(/version=[B-Z]/);
const selected=new URL(p.url()).searchParams.get('version');
await p.locator('.workspace-dock').getByRole('button',{name:'应用',exact:true}).click();
const request=p.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/studio/apply'));await panel.getByRole('button',{name:'应用到项目'}).click();const job=await(await request).json();await expect.poll(async()=>(await state()).jobs.find(j=>j.id===job.id)?.log.includes('thread.started'),{timeout:60000}).toBe(true);
await server.restart();await p.reload();await expect(panel.getByRole('button',{name:'应用到项目'})).toBeVisible();await expect(panel.locator('code',{hasText:job.id.slice(0,8)})).toBeVisible();
await expect.poll(async()=>(await state()).jobs.find(j=>j.id===job.id)?.status,{timeout:400000,intervals:[1500]}).toBe('review');
const s=await state(),j=s.jobs.find(j=>j.id===job.id);await p.goto(base+'/archive/index.html');await p.locator('h1').first().waitFor();await p.screenshot({path:dir+'/reopened.png'});fs.writeFileSync(dir+'/result.json',JSON.stringify({selected,job:job.id,status:j.status,shortIdShown:true,restoredPanel:true,files:j.written,destination:p.url()},null,2));
}finally{await ctx.close();await video.saveAs(dir+'/restart.webm');await browser.close();await server.close()}
