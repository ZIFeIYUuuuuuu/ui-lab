import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
const rows=JSON.parse(fs.readFileSync('catalog/knowledge-index.json'));
const browser=await chromium.launch({channel:'chrome'});
const dir=process.env.QUALITY_MOTION_EVIDENCE || 'reports/quality-evolution/evidence/iteration-1-motion';
const base=process.env.QUALITY_URL || 'http://127.0.0.1:5193';
fs.mkdirSync(dir,{recursive:true});
const results=[];
const compare = process.env.QUALITY_MOTION_COMPARISON === "1";

function sideControls(page, side) {
  return {
    getByRole: (...args) => side.getByRole(...args),
    getByLabel: (...args) => side.getByLabel(...args),
    locator: (...args) => side.locator(...args),
    mouse: page.mouse,
    keyboard: page.keyboard,
    inputSession: () => page.context().newCDPSession(page),
    waitForTimeout: (ms) => page.waitForTimeout(ms),
  };
}
async function run(slug, fn, opts={}){
  const idx=rows.find(x=>x.id.endsWith('/'+slug));
  const m=JSON.parse(fs.readFileSync(idx.manifestPath));
  for(const v of ['recommended','avoid']){
    const c=await browser.newContext({viewport:{width:compare?1280:860,height:690},recordVideo:{dir},...opts});
    const p=await c.newPage(), logs=[];
    p.on('pageerror',e=>logs.push({type:'pageerror',text:e.message}));
    p.on('console',e=>{if(e.type()==='error'||e.type()==='warning')logs.push({type:e.type(),text:e.text()})});
    const routeVariant=compare?'comparison':v;
    const name=slug+'--'+routeVariant+(compare?'--'+v:'')+(opts.reducedMotion?'--'+opts.reducedMotion:'');
    let evidence;
    try {
      await p.goto(base+'/'+m[routeVariant+'Examples'][0].path);
      const side=compare?p.locator('.comparison-grid > section').nth(v==='avoid'?1:0):p;
      await side.locator('.fn-lab').first().waitFor();
      evidence=await fn(compare?sideControls(p,side):p,v==='avoid');
      await p.screenshot({path:dir+'/'+name+'.png'});
      results.push({id:m.id,variant:v,routeVariant,preference:opts.reducedMotion||'no-preference',status:logs.some(x=>x.type==='pageerror')?'FAIL':'PASS',evidence,logs});
    }catch(error){results.push({id:m.id,variant:v,routeVariant,status:'FAIL',error:String(error),logs});}
    finally{
      const video=p.video();await c.close();await video.saveAs(dir+'/'+name+'.webm');await video.delete();
      fs.writeFileSync(dir+'/results.json',JSON.stringify(results,null,2)+'\n');
    }
  }
}
await run('map-wxad-functional-motion-5',async(p,avoid)=>{
 const b=p.getByRole('button',{name:'正文',exact:true});
 const box=await b.boundingBox();
 await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(4,4);await p.mouse.up();
 await expect(b).toHaveAttribute('aria-pressed',String(avoid));
 await b.focus();await p.keyboard.press('Space');await expect(b).toHaveAttribute('aria-pressed','true');
 return {cancelledClickStayedCover:!avoid,keyboardCommit:true};
});
await run('map-wxad-likes-3',async(p,avoid)=>{
 const b=p.getByRole('button',{name:'赞同',exact:true});
 await b.press('Space');await expect(p.locator('output')).toContainText('13');await expect(p.locator('[data-burst]')).toHaveAttribute('data-burst','true');
 await b.press('Space');await expect(p.locator('output')).toContainText('12');
 await expect(p.locator('[data-burst]')).toHaveAttribute('data-burst',String(avoid));
 return {retractionFiresParticles:avoid};
});
await run('map-emil-7-practical-animation-tips-2',async(p)=>{
 const input=p.getByLabel('本地 JSON');
 const b=p.getByRole('button',{name:'读取清单'});
 await input.setInputFiles('README.md');await b.click();await expect(p.locator('output')).toHaveAttribute('data-state','error');
 await input.setInputFiles('catalog/library-registry.json');await b.click();await expect(p.locator('output')).toHaveAttribute('data-state','success');
 return {output:await p.locator('output').innerText(),source:'catalog/library-registry.json'};
});
await run('map-wxad-making-fluid-interfaces-3',async(p,avoid)=>{
 await p.getByRole('button',{name:'展开纸样'}).click();
 const target=p.getByRole('button',{name:'涂布纸'});
 await (avoid?expect(target).toBeDisabled():expect(target).toBeEnabled());
 if(!avoid){await target.press('Space');await expect(target).toHaveAttribute('aria-pressed','true');await p.getByRole('button',{name:'收起纸样'}).press('Space')}
 return {inputBlockedDuringTransition:avoid};
});
await run('map-emil-great-animations-7',async(p,avoid)=>{
 await p.getByRole('checkbox',{name:'慢放'}).check();
 const b=p.getByRole('button',{name:'反向切换'});
 await b.press('Space');await p.waitForTimeout(180);await b.press('Space');
 const gap=Number((await p.locator('output').innerText()).match(/(\d+) px/)[1]);
 if(avoid)expect(gap).toBeGreaterThan(50);else expect(gap).toBe(0);
 return {inputStartGapPx:gap};
});
await run('map-wxad-trail-3',async(p,avoid)=>{
 const b=p.getByLabel('沿轨道滑动或按左右方向键');
 await b.focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');
 const current=await p.locator('output').innerText();const gap=Number(current.match(/差 (\d+)/)[1]);
 if(avoid)expect(gap).toBe(0);else expect(gap).toBeGreaterThan(0);
 await expect(p.locator('output')).toContainText('差 0 px');
 return {sampleAtMovement:current,settled:await p.locator('output').innerText()};
});
await run('map-emil-good-vs-great-animations-5',async(p,avoid)=>{
 await p.getByLabel('弹簧档位').selectOption('低阻尼');
 const b=p.getByLabel('移动指针或按方向键调整光斑');const box=await b.boundingBox();
 await p.mouse.move(box.x+box.width-28,box.y+box.height-20);
 const current=await p.locator('output').innerText();const gap=Number(current.match(/差 (\d+)/)[1]);
 if(avoid)expect(gap).toBe(0);else expect(gap).toBeGreaterThan(0);
 await expect(p.locator('output')).toContainText('差 0 px');
 return {sampleAtMovement:current};
});
await run('map-wxad-wxad-21',async(p,avoid)=>{
 await p.getByRole('button',{name:/浏览人物资料/}).press('Enter');
 const back=p.getByRole('button',{name:'返回人物目录'});
 await expect(back).toBeFocused();
 await expect(p.locator('.identity-detail img')).toHaveCSS('object-position',avoid?'50% 85%':'50% 25%');
 await p.keyboard.press('Escape');await expect(p.getByRole('button',{name:/浏览人物资料/})).toBeFocused();
 return {cropContinuity:!avoid,returnFocus:true};
});
await run('map-wxad-wxad12-3',async(p,avoid)=>{
 const slider=p.getByRole('slider',{name:'裁切焦点'});
 await slider.fill('42');await p.getByRole('button',{name:'放大校样'}).click();
 if(avoid)await expect(slider).toBeDisabled();else {await expect(slider).toHaveValue('42');await slider.fill('54');}
 await p.getByRole('button',{name:'返回概览'}).click();
 await expect(slider).toHaveValue(avoid?'28':'54');
 return {afterCollapse:await slider.inputValue()};
});
await run('map-wxad-interactive-design-in-ai-13',async(p,avoid)=>{
  await p.getByRole('checkbox',{name:'慢放'}).check();
  const b=p.getByRole('button',{name:'反向切换'});
  await b.press('Space');
  await p.waitForTimeout(170);
  await b.press('Space');
  const out=p.getByRole('status');
  await expect(out).toContainText(/· [1-9]\d* 帧/,{timeout:4000});
  const raw=await out.innerText();
  const gap=Number(raw.match(/起始跳距 (\d+)px/)[1]);
  if(avoid)expect(gap).toBeGreaterThan(50);else expect(gap).toBe(0);
  return {afterFrameSampling:raw,gap};
});
await run('map-wxad-scroll-mock-6',async(p,avoid)=>{
  await p.getByRole('combobox',{name:/目标更新率/}).selectOption('15');
  const area=p.getByLabel('拖动档案列表');
  const b=await area.boundingBox();
  const x=b.x+b.width*.5,y=b.y+b.height*.8;
  await p.mouse.move(x,y);await p.mouse.down();
  await p.mouse.move(x,y-85,{steps:5});
  await p.waitForTimeout(145);await p.mouse.up();
  await expect(p.getByRole('status')).toContainText('释放前已停稳 · 惯性位移 0px');
  await p.mouse.move(x,y);await p.mouse.down();
  await p.mouse.move(x,y-85,{steps:5});await p.mouse.up();
  await expect(p.getByRole('status')).toContainText(/次更新.*最大间隔/,{timeout:7000});
  const raw=await p.getByRole('status').innerText();
  const interval=Number(raw.match(/最大间隔 ([\d.]+)ms/)[1]);expect(interval).toBeGreaterThan(60);
  return {interval,browserResult:raw};
});
await run('map-wxad-scroll-mock-6',async(p)=>{
  const area=p.getByLabel('拖动档案列表');
  await area.scrollIntoViewIfNeeded();
  const b=await area.boundingBox();
  const cdp=await (p.inputSession ? p.inputSession() : p.context().newCDPSession(p));
  const x=b.x+b.width*.5,y=b.y+b.height*.7;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-i*10}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect(p.getByRole('status')).toHaveText('减弱动态 · 已停止');
  const scroll=await area.evaluate(el=>el.scrollTop);expect(scroll).toBeGreaterThan(40);
  return {scrollReduced:scroll,input:'CDP touch'};
},{hasTouch:true,isMobile:true,reducedMotion:'reduce',viewport:{width:390,height:844}});
await run('map-wxad-trail-3',async(p)=>{
 const area=p.getByLabel('沿轨道滑动或按左右方向键');
 await area.scrollIntoViewIfNeeded();
 const b=await area.boundingBox();
 const cdp=await (p.inputSession ? p.inputSession() : p.context().newCDPSession(p)),y=b.y+b.height*.5;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+28,y}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b.x+b.width-23,y}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const raw=await p.getByRole('status').innerText();
 expect(Number(raw.match(/目标 (\d+) px/)[1])).toBeGreaterThan(150);
 expect(raw).toContain('差 0 px');
 return {distance:raw,input:'CDP touch'};
},{hasTouch:true,isMobile:true,reducedMotion:'reduce',viewport:{width:390,height:844}});
await browser.close();
console.log(results.filter(x=>x.status==='FAIL'));

process.exitCode=results.some(x=>x.status==='FAIL')?1:0;
