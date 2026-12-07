import { chromium } from "@playwright/test";
import fs from "node:fs/promises";

const base = process.env.QUALITY_URL || "http://127.0.0.1:5205";
const folder = "reports/quality-evolution/evidence/independent/book-states-candidate-4";
await fs.mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:"chrome"});
const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:"reduce",recordVideo:{dir:folder}});
const page=await context.newPage(),results=[],errors=[];
page.on("pageerror",e=>errors.push(e.message));
async function inspect(id, run){
 const [kind,name]=id.split("/");
 const root={principle:"principles","quality-rule":"quality-rules",recipe:"recipes"}[kind];
 for (const variant of ["recommended","avoid","comparison"]){
  const route="/knowledge/"+root+"/"+name+"/examples/"+variant+"/index.html";
  try{
   await page.goto(base+route);
   await page.locator(".fn-lab").first().waitFor();
   const data=[];
   for(const side of await page.locator(".fn-lab").all())data.push(await run(side));
   await page.screenshot({path:folder+"/"+name+"-"+variant+".png",fullPage:true});
   results.push({id,variant,route,data});
  }catch(e){results.push({id,variant,route,error:String(e)})}
 }
}
try{
 await inspect("principle/book-build-iterate",async side=>{
  const name=side.getByRole("textbox",{name:"校样名称"}),time=side.getByLabel("开始时间");
  await name.fill("第一个");await side.getByRole("button",{name:"安排校对"}).tap();
  await name.fill("第二个");await side.getByRole("button",{name:"安排校对"}).tap();
  const conflict={list:await side.locator("li").allTextContents(),status:await side.getByRole("status").innerText(),timeInvalid:await time.getAttribute("aria-invalid"),timeLinked:await time.getAttribute("aria-describedby"),name:await name.inputValue()};
  await time.fill("10:00");await side.getByRole("button",{name:"安排校对"}).tap();
  return {conflict,afterCorrection:await side.locator("li").allTextContents()};
 });
 await inspect("quality-rule/book-field-inset",async side=>{
  await side.getByRole("checkbox",{name:"深色表面"}).check();
  const input=side.getByRole("textbox",{name:"送样编码"});
  await input.press("Tab");
  await page.keyboard.press("Shift+Tab");
  const focus=await input.evaluate(el=>({active:el===document.activeElement,outline:getComputedStyle(el).outlineColor,width:getComputedStyle(el).outlineWidth}));
  await input.fill("");
  await side.getByRole("button",{name:"检查边界"}).tap();
  return {focus,status:await side.getByRole("status").innerText(),invalid:await input.getAttribute("aria-invalid"),nativeInvalid:await input.evaluate(el=>el.matches(":invalid")),enabled:await input.isEnabled(),stateControls:await side.getByRole("button").allTextContents()};
 });
 await inspect("recipe/book-input-inset",async side=>{
  const input=side.getByRole("textbox",{name:"版次编码"}),check=side.getByRole("button",{name:"核对编码"});
  await check.tap();
  const invalid=await input.getAttribute("aria-invalid");
  await input.fill("校样-11");
  await check.tap();
  const status=await side.getByRole("status").innerText();
  await side.getByRole("checkbox",{name:"交付已锁定"}).check();
  return {invalid,status,locked:await input.isDisabled(),themeControls:await side.getByRole("checkbox").allTextContents()};
 });
}finally{
 const video=page.video();
 await context.close();await video.saveAs(folder+"/interaction.webm");await video.delete();
 await fs.writeFile(folder+"/result.json",JSON.stringify({base,browser:browser.version(),results,errors},null,2)+"\n");
 await browser.close();
}
