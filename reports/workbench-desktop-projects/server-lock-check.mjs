import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
const origin=process.env.STUDIO_URL||'http://127.0.0.1:5783',pid='native-2c429b6263c76f93';
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1440,height:900}}),f=p.frameLocator('iframe').first();
try {
 await p.goto(origin+'/workbench/studio/?project='+pid+'&version=B');await expect(f.locator('#workspace')).toBeVisible();
 await p.keyboard.press('Alt+a');await f.locator('#workspace').click({position:{x:2,y:2}});await p.getByRole('button',{name:'锁定此区域',exact:true}).click();
 await expect(p.getByRole('button',{name:/解锁 ·/}).filter({visible:true})).toHaveAttribute('title','#workspace');
 const slider=p.getByRole('slider').filter({visible:true}).first();await slider.press('End');
 const response=p.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/studio/draw'));
 await p.getByRole('button',{name:'抽一个版本',exact:true}).filter({visible:true}).click();
 const r=await response,j=await r.json();expect(r.status(),JSON.stringify(j)).toBe(400);expect(j.error).toContain('锁定');
 await fs.writeFile('reports/workbench-desktop-projects/server-lock.json',JSON.stringify({scope:'整页',locked:'#workspace',amount:100,status:r.status(),message:j.error},null,2));
}finally{await b.close();}
