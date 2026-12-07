import fs from "node:fs";
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const [site,label,...filter]=process.argv.slice(2);
const root="reports/quality-evolution/evidence/independent/"+label;
fs.mkdirSync(root,{recursive:true});
const browser=await chromium.launch({channel:"chrome"});
const entries=JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const units=[
  "principle/map-wxad-spross-4",
  "principle/map-emil-you-dont-need-animations-3",
  "principle/map-emil-7-practical-animation-tips-7",
  "technique/map-emil-building-a-drawer-component-4",
  "recipe/book-drawer-layering",
];
const results=[];
async function operate(page,lab,id,avoid){
  const button=(name)=>lab.getByRole("button",{name,exact:true});
  const click=(name)=>button(name).click();
  if(id===units[0]){
    const trigger=button("添加标签");
    await trigger.press("Enter");
    const pop=lab.locator(".edge-popover");
    await expect(pop).toBeAttached();
    await expect(pop.locator(".edge-popover-body")).toHaveCSS("visibility","visible");
    const origin=await pop.locator(".edge-popover-body").evaluate(el=>getComputedStyle(el).transformOrigin);
    const side=await pop.getAttribute("data-side");
    const boundary=await lab.locator(".edge-boundary").boundingBox();
    const box=await pop.boundingBox();
    const visibleWidth=Math.max(0,Math.min(box.x+box.width,boundary.x+boundary.width)-Math.max(box.x,boundary.x));
    const visibleHeight=Math.max(0,Math.min(box.y+box.height,boundary.y+boundary.height)-Math.max(box.y,boundary.y));
    assert.equal(visibleWidth>=box.width-1&&visibleHeight>=box.height-1,!avoid);
    await trigger.press("Escape");
    await expect(trigger).toBeFocused();
    await lab.getByRole("combobox",{name:"锚点位置"}).selectOption("左上");
    await trigger.press("Enter");
    await button("技术审阅").click();
    await expect(lab.locator("output")).toContainText("已添加 技术审阅");
    return {origin,side,visibleRatio:(visibleWidth*visibleHeight)/(box.width*box.height)};
  }
  if(id===units[1]){
    const tab=lab.getByRole("tab",{name:"已归档"});
    const next=button("打开五月归档");
    await tab.press("Enter");
    assert.equal(await next.isDisabled(),avoid);
    await expect(next).toBeEnabled();
    await next.press("Enter");
    await expect(lab.locator("output")).toContainText("已打开");
    await lab.getByRole("tab",{name:"已归档"}).press("ArrowRight");
    await expect(lab.getByRole("tab",{name:"与我有关"})).toBeFocused();
    const nextStep=button("查看我提交的校样");
    assert.equal(await nextStep.isDisabled(),avoid);
    return {initialBlocked:avoid,secondBlocked:await nextStep.isDisabled()};
  }
  if(id===units[2]){
    const read=async (name)=>{
      await click(name);
      const result=lab.locator("output");
      await expect(result).toHaveText(/反馈帧 \d+ ms · 形状收尾 \d+ ms/);
      return (await result.innerText()).match(/\d+/g).map(Number);
    };
    const short=await read("标记已校对");
    const wide=await read("展开票据详情");
    if(avoid)assert(short[0]>400&&wide[0]>400, JSON.stringify({short,wide}));
    else assert(short[0]<short[1]&&wide[0]<wide[1]&&wide[1]-short[1]>90,JSON.stringify({short,wide}));
    return {short,wide};
  }
  if(id===units[3]){
    await click("打开装订工单");
    const modal=page.getByRole("dialog");
    const handle=modal.getByRole("button",{name:"横拖把手"});
    const point=await handle.boundingBox();
    assert(point);
    const x=point.x+point.width/2,y=point.y+point.height/2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+96,y,{steps:10});
    await page.mouse.up();
    const status=modal.getByRole("status");
    await expect(status).toContainText("次指针更新");
    const commits=Number((await status.innerText()).match(/提交 (\d+) 次/)[1]);
    assert.equal(commits>0,avoid);
    await modal.getByRole("button",{name:"关闭工单"}).press("Enter");
    await expect(button("打开装订工单")).toBeFocused();
    return {commits};
  }
  await lab.getByRole("checkbox",{name:"暗色主题"}).check();
  await click("打开校对清单");
  const modal=page.getByRole("dialog");
  await expect(modal).toHaveAttribute("data-dark","true");
  const look=await modal.evaluate(node=>[getComputedStyle(node).backgroundColor,getComputedStyle(node).borderColor,getComputedStyle(node).boxShadow]);
  await modal.getByRole("checkbox",{name:"封面图校对"}).check();
  await modal.getByRole("button",{name:"保存清单"}).click();
  await expect(lab.locator("output")).toHaveText("本地清单已保存");
  await expect(button("打开校对清单")).toBeFocused();
  return {look};
}
async function replay(id) {
  const info=entries.find(entry=>entry.id===id);
  const manifest=await fetch(new URL(info.manifestPath,site)).then(res=>res.json());
  const directory=root+"/"+id.replace("/","--");
  fs.mkdirSync(directory,{recursive:true});
  const context=await browser.newContext({viewport:{width:1280,height:850},recordVideo:{dir:directory,size:{width:992,height:680}}});
  const page=await context.newPage();
  page.setDefaultTimeout(5300);
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  try{
    for(const variant of ["recommended","avoid","comparison"]){
      await page.goto(new URL(manifest[variant+"Examples"][0].path,site).href);
      const stage=page.locator(".stage-content");
      const scopes=variant==="comparison"?stage.locator(".comparison-grid > section .fn-lab"):stage.locator(".fn-lab");
      await scopes.first().waitFor();
      const surfaces=variant==="comparison"?2:1;
      for(let index=0;index<surfaces;index+=1){
        const row={id,variant,index};
        try{
          row.result=await operate(page,scopes.nth(index),id,variant==="avoid"||index===1);
          row.screenshot=directory+"/"+variant+"-"+index+".png";
          await page.screenshot({path:row.screenshot});
        }catch(error){row.error=error.message;}
        results.push(row);
      }
    }
  }finally{
    const video=page.video();
    await context.close();
    await video.saveAs(directory+"/interaction.webm");
    await video.delete();
    fs.writeFileSync(directory+"/run.json",JSON.stringify({id,site,errors,results:results.filter(row=>row.id===id)},null,2)+"\n");
  }
}
try{
  for(const id of units.filter(id=>!filter.length||filter.includes(id))) await replay(id);
  fs.writeFileSync(root+"/run.json",JSON.stringify({site,browser:browser.version(),results},null,2)+"\n");
  for(const r of results)console.log(r.id,r.variant,r.index,r.result??r.error);
}finally{await browser.close();}
