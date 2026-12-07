import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const base='http://127.0.0.1:5783',dir=fileURLToPath(new URL('.',import.meta.url));
const root='/Users/zifeiyu/Desktop/前端小玩意',filename='pelican-bicycle.html';
async function snapshot(){
 const file=path.join(root,filename),stat=await fs.stat(file);
 return {entries:(await fs.readdir(root)).sort(),mtime:stat.mtime.toISOString(),sha256:createHash('sha256').update(await fs.readFile(file)).digest('hex')};
}
const before=await snapshot(),result={project:'前端小玩意',entry:filename};
const b=await chromium.launch({channel:'chrome'}),c=await b.newContext({viewport:{width:1440,height:900},recordVideo:{dir,size:{width:1440,height:900}}}),p=await c.newPage();
try{
 await p.goto(base+'/workbench/projects/?connect=1');await expect(p.locator('#status')).toContainText('已连接',{timeout:25000});
 await p.getByRole('button',{name:/^前端小玩意/}).click();await p.getByRole('button',{name:'选择只读网页'}).click();
 await expect(p.locator('#read-entry')).toBeVisible();await p.locator('#read-entry').fill(filename);await p.screenshot({path:dir+'readonly-permission.png'});
 await p.getByRole('button',{name:'只读打开',exact:true}).click();await p.waitForURL(/preview.html\?project=view-/);
 const iframe=p.frameLocator('iframe');await expect(iframe.locator('#ride')).toBeVisible();
 result.hostTitle=await iframe.locator('title').first().textContent();
 const h=await p.locator('iframe').evaluate(f=>({src:new URL(f.src).origin,width:f.getBoundingClientRect().width,height:f.getBoundingClientRect().height}));
 expect(h.src).not.toBe(base);expect(h.width).toBe(1440);expect(h.height).toBe(900);result.host=h;
 await p.screenshot({path:dir+'readonly-host.png'});
 await p.reload();await expect(iframe.locator('#ride')).toBeVisible();
 const id=new URL(p.url()).searchParams.get('project');
 const refuse=await p.request.get(base+'/api/studio/state?project='+id);
 expect(refuse.status()).toBe(400);result.writeServiceLookup=await refuse.json();
 const after=await snapshot();expect(after).toEqual(before);result.originalSHA256=after.sha256;result.originalMtime=after.mtime;result.rootListingUnchanged=true;
 await p.getByRole('link',{name:/项目库/}).click();await expect(p.locator('#history .card').filter({hasText:filename})).toBeVisible();result.recent=true;
} catch(e){result.error=String(e);throw e;}finally{
 await fs.writeFile(dir+'external-readonly.json',JSON.stringify(result,null,2));const v=p.video();await c.close();await fs.rename(await v.path(),dir+'external-readonly.webm');await b.close();
}
