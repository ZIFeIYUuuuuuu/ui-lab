import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('.',import.meta.url)), staged=process.argv.includes('--stage'),before=process.argv.includes('--before');
const base='http://127.0.0.1:'+(staged?'5795':'5783'), host='http://127.0.0.1:'+(staged?'5797':'5792')+'/demo-lab/index.html',key=before?'before':staged?'stage':'verified';
const b=await chromium.launch({channel:'chrome'}),c=await b.newContext({viewport:{width:1440,height:900},recordVideo:{dir,size:{width:1440,height:900}}}),p=await c.newPage(),f=p.frameLocator('iframe').first();
const outcomes={base,host},dock=p.getByRole('navigation',{name:'工作工具'});
const region=f.locator('#knowledge-navigation'),title=f.locator('#workspace h1').first(),button=name=>p.getByRole('button',{name,exact:true}).filter({visible:true});
const styles=el=>el.evaluate(n=>{const c=getComputedStyle(n);return [c.font,c.width,c.height,c.padding,c.color];});
try{
 if(staged){
 await p.goto(base+'/workbench/projects/?connect=1');await expect(p.locator('#status')).toContainText('已连接',{timeout:30000});
 await p.locator('#projects').getByRole('button',{name:/^ui-lab/}).click();await p.locator('#permission').selectOption('write');
 await p.locator('#page').selectOption('__native__');await p.locator('#address').fill(host);await p.locator('#native-entry').fill('reports/workbench-desktop-projects/lock-check/demo-lab/index.html');await p.locator('#grant').check();await p.locator('#open').click();await p.waitForURL(/\/studio\/\?project=native-/);
 }else await p.goto(base+'/workbench/studio/?project=native-2c429b6263c76f93&version=B');
 await expect(region).toBeVisible();outcomes.opaque=await p.locator('iframe').first().evaluate(frame=>frame.contentDocument===null);expect(outcomes.opaque).toBe(true);
 await p.keyboard.press('Alt+a');await dock.waitFor();await region.click({position:{x:2,y:2}});await button('锁定此区域').click();
 if(before){await expect(p.getByText('请选择带唯一标识的组件或区域。',{exact:true}).filter({visible:true})).toBeVisible();outcomes.reproduced=true;}
 else{
  const unlock=p.getByRole('button',{name:/解锁 ·/}).filter({visible:true});
  await expect(unlock).toBeVisible();outcomes.locked=await unlock.getAttribute('title');expect(outcomes.locked).toBe('#knowledge-navigation');
  await p.screenshot({path:dir+'lock-'+key+'.png'});
  const beforeStyles=await styles(region),pid=new URL(p.url()).searchParams.get('project');
  const state=async()=>(await(await p.request.get(base+'/api/studio/state?project='+pid)).json());
  const initialCount=(await state()).versions.length;
  await dock.getByRole('button',{name:'选元素',exact:true}).click();
  await region.locator('a').first().click();await button('抽一个版本').click();
  await expect(p.getByText(/所选范围与锁定区域.*重叠/).filter({visible:true})).toBeVisible();expect((await state()).versions.length).toBe(initialCount);outcomes.insideRejected=true;
  await dock.getByRole('button',{name:'选元素',exact:true}).click();await title.click();
  const response=p.waitForResponse(r=>r.request().method()==='POST'&&r.url().endsWith('/api/studio/draw'));
  await button('抽一个版本').click();const payload=await(await response).json();expect(payload.error).toBeUndefined();outcomes.version=payload.id;
  await expect(f.locator('style[data-studio-preview]')).toHaveAttribute('data-studio-preview',payload.id);
  expect(await styles(region)).toEqual(beforeStyles);outcomes.lockedStylePreserved=true;
  const v=(await state()).versions.find(v=>v.id===payload.id);expect(v.protectedTargets[0].selector).toBe('#knowledge-navigation');expect(v.scopeTarget?.ancestors||v.protectedTargets[0].ancestors).toBeDefined();
  outcomes.record={locks:v.protectedTargets,scope:v.scope,changes:v.changes};
 }
}catch(e){outcomes.error=String(e);throw e;}finally{
 await fs.writeFile(dir+'lock-'+key+'.json',JSON.stringify(outcomes,null,2));const v=p.video();await c.close();await fs.rename(await v.path(),dir+'lock-'+key+'.webm');await b.close();
}
