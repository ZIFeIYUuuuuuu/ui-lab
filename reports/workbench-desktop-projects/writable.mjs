import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('.',import.meta.url)),base='http://127.0.0.1:5783',host='http://127.0.0.1:5792/demo-lab/index.html';
const b=await chromium.launch({channel:'chrome'}),c=await b.newContext({viewport:{width:1440,height:900},recordVideo:{dir,size:{width:1440,height:900}}}),p=await c.newPage();
const result={host,entry:'demo-lab/index.html',permission:'本次选择的工作区根目录内，已明确勾选接入所选 HTML'};
const dock=p.getByRole('navigation',{name:'工作工具'}),fr=p.frameLocator('iframe').last();
const action=async(title,endpoint)=>{
 const resp=p.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/studio/'+endpoint));
 await p.getByRole('button',{name:title,exact:true}).filter({visible:true}).click();const payload=await(await resp).json();expect(payload.error).toBeUndefined();return payload;
};
const geometry=el=>el.evaluate(node=>{const style=getComputedStyle(node);return {padding:style.padding,fontWeight:style.fontWeight,color:style.color,borderRadius:style.borderRadius};});
try{
 await p.goto(host);await expect(p.locator('h1').first()).toBeVisible({timeout:30000});const before=await geometry(p.locator('h1').first());
 await p.screenshot({path:dir+'native-before.png'});
 await p.goto(base+'/workbench/projects/?connect=1');await expect(p.locator('#status')).toContainText('已连接',{timeout:30000});
 await p.locator('#projects').getByRole('button',{name:/^ui-lab/}).click();await p.locator('#page').selectOption('__native__');
 await p.locator('#address').fill(host);await p.locator('#native-entry').fill('demo-lab/index.html');await p.locator('#grant').check();
 await p.screenshot({path:dir+'native-grant.png'});
 await p.locator('#open').click();await p.waitForURL(/\/studio\/\?project=native-/);
 result.id=new URL(p.url()).searchParams.get('project');
 await expect(fr.locator('style[data-studio-preview]')).toHaveAttribute('data-studio-preview','A');
 const title=fr.locator('h1').first();await expect(title).toBeVisible();
 await p.keyboard.press('Alt+a');await dock.waitFor();
 await title.click();await dock.getByRole('button',{name:'抽卡',exact:true}).click();
 const version=await action('抽一个版本','draw');await expect(fr.locator('style[data-studio-preview]')).toHaveAttribute('data-studio-preview',version.id);
 const selected=await geometry(title);expect(selected).not.toEqual(before);
 await dock.getByRole('button',{name:'应用',exact:true}).click();const j=await action('应用到项目','apply');result.job=j.id;result.version=version.id;await fs.writeFile(dir+'native-job.json',JSON.stringify(result,null,2));
 const state=()=>c.request.get(base+'/api/studio/state?project='+result.id).then(r=>r.json());
 await expect.poll(async()=>{const job=(await state()).jobs.find(x=>x.id===j.id);if(['failed','interrupted','conflict'].includes(job.status))throw Error(job.error);return job.status;},{timeout:480000,intervals:[1500]}).toBe('review');
 await p.goto(host);await expect(p.locator('h1').first()).toBeVisible();const after=await geometry(p.locator('h1').first());expect(after).toEqual(selected);
 result.before=before;result.selected=selected;result.after=after;
 await p.screenshot({path:dir+'native-after.png'});
}catch(e){result.error=String(e);throw e;}finally{
 await fs.writeFile(dir+'native.json',JSON.stringify(result,null,2));const v=p.video();await c.close();await fs.rename(await v.path(),dir+'native.webm');await b.close();
}
