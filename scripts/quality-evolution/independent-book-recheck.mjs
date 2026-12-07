import { chromium } from "@playwright/test";
import fs from "node:fs/promises";

const base=process.env.QUALITY_URL || "http://127.0.0.1:5207";
const label=process.env.QUALITY_LABEL || "candidate-6";
const folder="reports/quality-evolution/evidence/independent/book-recheck-"+label;
await fs.mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:"chrome"});
const tests=[
 ["principle/book-build-iterate","principles",390,async(s)=>{
  const time=s.getByLabel("开始时间"),name=s.getByRole("textbox",{name:"校样名称"}),submit=s.getByRole("button",{name:"安排校对"});
  await name.fill("第一份");await submit.tap();
  await name.fill("第二份");await submit.tap();
  const result={during:await s.locator("li").allTextContents(),error:await s.getByRole("alert").allTextContents(),invalid:await time.getAttribute("aria-invalid"),description:await time.getAttribute("aria-describedby"),focus:await time.evaluate(el=>el===document.activeElement)};
  await time.fill("10:15");await submit.tap();
  return {...result,after:await s.locator("li").allTextContents()};
 }],
 ["principle/book-photo-quality","principles",1280,async(s)=>{
  const range=s.getByRole("slider"), input=s.locator('input[type=file]');
  const initial={imgs:await s.locator('img').count(),upload:await input.count(),slider:await range.count()};
  const confirm=s.getByRole("button",{name:"确认封面构图"});
  let beforeConfirmation=null,afterConfirmation=null;
  if (await confirm.count()){
   await confirm.click();
   beforeConfirmation=await s.getByRole("status").innerText();
  }
  if (initial.upload) await input.setInputFiles("public/grace-hopper.jpg");
  if (await range.count()) await range.press("End");
  if (await confirm.count()){
   await confirm.click();
   afterConfirmation=await s.getByRole("status").innerText();
  }
  return {initial,beforeConfirmation,afterConfirmation,caption:await s.locator("figcaption").innerText(),images:await s.locator("img").evaluateAll(nodes=>nodes.map(n=>({src:n.getAttribute("src"),position:getComputedStyle(n).objectPosition})))};
 }],
 ["quality-rule/book-field-inset","quality-rules",390,async(s)=>{
  let results=[];
  for(const theme of [false,true]){
   await s.getByRole("checkbox",{name:"深色表面"}).setChecked(theme);
   const state=s.getByRole("combobox",{name:"验收状态"}),input=s.getByRole("textbox",{name:"送样编码"}), inspect=s.getByRole("button",{name:"检查边界"});
   await state.selectOption("普通");await state.press("Tab");
   const focus=await input.evaluate(el=>({active:el===document.activeElement,outline:getComputedStyle(el).outlineWidth}));
   await state.selectOption("错误");await inspect.tap();
   const invalid={value:await input.getAttribute("aria-invalid"),description:await input.getAttribute("aria-describedby"),response:await s.getByRole("status").innerText()};
   await state.selectOption("禁用");await inspect.tap();
   results.push({theme,focus,invalid,disabled:await input.isDisabled(),readout:await s.getByRole("status").innerText()});
  }
  return results;
 }],
 ["quality-rule/book-media-crop","quality-rules",1280,async(s)=>{
  let results=[];
  for(const ratio of ["16 / 9","1 / 1"]){
   await s.getByRole("combobox",{name:"裁切比例"}).selectOption(ratio);
   for(const key of ["Home","End"]){
    await s.getByRole("slider",{name:"垂直焦点"}).press(key);
    await s.locator("img").evaluate(img=>img.decode());
    await s.getByRole("button",{name:"采样文字底纹"}).click();
    const result=await s.evaluate(el=>{
     const img=el.querySelector("img"),cap=el.querySelector("figcaption");
     const a=img.getBoundingClientRect(),b=cap.getBoundingClientRect();
     return {imageHeight:a.height,captionHeight:b.height,unsampledGap:b.bottom-a.bottom,readout:el.querySelector("output").innerText};
    });
    results.push({ratio,key,...result});
   }
  }
  return results;
 }],
 ["recipe/book-drawer-layering","recipes",390,async(s,p)=>{
  let results=[];
  const launch=s.getByRole("button",{name:"打开校对清单"});
  for(const dark of [false,true]){
   await s.getByRole("checkbox",{name:"暗色主题"}).setChecked(dark);
   await launch.tap();
   const drawer=p.getByRole("dialog",{name:"校对清单"}),last=drawer.getByRole("checkbox",{name:"交付单"});
   await last.scrollIntoViewIfNeeded();await last.tap();
   const scroll=await drawer.locator(".qn-sheet-body").evaluate(el=>el.scrollTop);
   const panel=await drawer.evaluate(el=>getComputedStyle(el).backgroundColor);
   const header=await drawer.locator("header").evaluate(el=>getComputedStyle(el).backgroundColor);
   const checkbox=await last.isChecked();
   await drawer.getByRole("button",{name:"保存清单"}).tap();
   await drawer.waitFor({state:"detached"});
   const returnFocus=await launch.evaluate(el=>el===document.activeElement);
   const output=await s.getByRole("status").innerText();
   await launch.tap();
   const savedItem=await last.isChecked();
   await last.scrollIntoViewIfNeeded();await last.tap();
   const alteredDraft=await last.isChecked();
   await drawer.getByRole("button",{name:"取消"}).tap();
   await drawer.waitFor({state:"detached"});
   await launch.tap();
   const afterCancel=await last.isChecked();
   await p.keyboard.press("Escape");
   await drawer.waitFor({state:"detached"});
   results.push({dark,scroll,panel,header,checkbox,closed:true,returnFocus,output,savedItem,alteredDraft,afterCancel});
  }
  return results;
 }],
 ["recipe/book-input-inset","recipes",390,async(s)=>{
  let results=[];
  for(const theme of [true,false]){
   await s.getByRole("checkbox",{name:"暗色表面"}).setChecked(theme);
   const input=s.getByRole("textbox",{name:"版次编码"}),check=s.getByRole("button",{name:"核对编码"});
   await input.fill("");await check.tap();
   const invalid=await input.getAttribute("aria-invalid");
   await input.fill("SU-14");await check.tap();
   await s.getByRole("checkbox",{name:"交付已锁定"}).check();
   results.push({theme,invalid,status:await s.getByRole("status").innerText(),locked:await input.isDisabled()});
   await s.getByRole("checkbox",{name:"交付已锁定"}).uncheck();
  }
  return results;
 }],
];
const report=[];
const selected=new Set(process.argv.slice(2));
try{
 for(const [id,directory,width,run] of tests){
  if(selected.size && !selected.has(id)) continue;
  const name=id.split("/")[1], mobile=width===390;
  const context=await browser.newContext({viewport:{width,height:mobile?(name==="book-drawer-layering"?667:844):900},hasTouch:mobile,isMobile:mobile,reducedMotion:"reduce",recordVideo:{dir:folder}});
  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const runs=[];
  try{
   for(const variant of ["recommended","avoid","comparison"]){
    const route="/knowledge/"+directory+"/"+name+"/examples/"+variant+"/index.html";
    try{
     await page.goto(base+route);
     await page.locator(".fn-lab").first().waitFor();
     const detail=[];
     for(const side of await page.locator(".fn-lab").all())detail.push(await run(side,page));
     await page.screenshot({path:folder+"/"+name+"-"+variant+".png",fullPage:true});
     runs.push({variant,route,detail});
    }catch(e){runs.push({variant,route,error:String(e)});}
   }
  }finally{
   const video=page.video();await context.close();await video.saveAs(folder+"/"+name+".webm");await video.delete();
   report.push({id,runs,errors});
  }
 }
}finally{
 await fs.writeFile(folder+"/result.json",JSON.stringify({base,browser:browser.version(),report},null,2)+"\n");
 await browser.close();
}
