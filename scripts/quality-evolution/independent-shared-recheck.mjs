import fs from "node:fs";
import crypto from "node:crypto";
import { chromium, expect } from "@playwright/test";

const [site, label, revision, ...filter] = process.argv.slice(2);
const folder = "reports/quality-evolution/evidence/independent/" + label;
fs.mkdirSync(folder,{recursive:true});
const entries = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const groups = {
  annotation: ["principle/map-wxad-facing-agents-and-designers-6","principle/map-wxad-small-p-3"],
  font: ["principle/map-wxad-font-family-8","principle/book-choose-fonts"],
  tooltips: ["pattern/map-wxad-springen-16","interaction/map-emil-7-practical-animation-tips-4"],
  taste: ["principle/map-emil-agents-with-taste-2","principle/map-emil-developing-taste-3","principle/map-emil-train-your-judgement-9"],
  archiveCard: ["recipe/compact-action-card","recipe/book-card-spacing-depth"],
  taskEmpty: ["principle/book-feature-first","principle/book-empty-state","pattern/book-empty"],
  visualDesign: ["principle/book-defer-detail","principle/book-personality"],
  emptyQA: ["quality-rule/book-empty-path","recipe/book-empty-state"],
};
const browser = await chromium.launch({channel:"chrome"});
const rows=[];
async function operate(group, area, isAvoid) {
  const button=(name)=>area.getByRole("button",{name,exact:true});
  switch(group){
    case "annotation":
      await button("折页").click();
      await area.getByRole("textbox").fill("校对内折页");
      await button("反转顺序").click();
      return { output: await area.locator("output").innerText() };
    case "font":
      await area.getByRole("combobox").selectOption("Georgia");
      return { font: await area.locator(".fn-paper p").evaluate((el)=>getComputedStyle(el).fontFamily) };
    case "tooltips": {
      const first=button("原寸");
      await first.focus();
      const tooltip=area.getByRole("tooltip");
      await expect(tooltip).toHaveText("在原尺寸检查版式");
      await button("放大").focus();
      await expect(tooltip).toHaveText("放大图像细节");
      const output=await tooltip.innerText();
      await button("放大").press("Escape");
      await expect(tooltip).toHaveCount(0);
      return { output };
    }
    case "taste":
      await button("切换方案 A").click();
      await button("切换详情").click();
      await button("切换详情").click();
      await area.getByRole("textbox").fill("两次按同一节奏触发");
      await button("留存观察").click();
      return { output: await area.locator("output").innerText() };
    case "archiveCard":
      await area.getByRole("slider").press("Home");
      await button("归档校样").click();
      return { width: (await area.locator("article").boundingBox()).width, archived:await button("撤销归档").isVisible() };
    case "taskEmpty":
      if (isAvoid) {
        await area.getByRole("textbox",{name:"筛选"}).fill("一号");
        return { creationAvailable:await button("创建校样").count(), feedback:await area.innerText() };
      }
      await area.getByRole("textbox",{name:"校样名称"}).fill("一号");
      await button("创建校样").click();
      await area.getByRole("textbox",{name:"筛选"}).fill("无匹配");
      const reset=area.getByRole("button",{name:/清除筛选/});
      await reset.click();
      return { recovered:await area.locator("li").innerText() };
    case "visualDesign":
      await area.getByRole("combobox").selectOption("出版");
      await button("留存校样").click();
      return { outcome:await button("已保存").count(), background:await area.locator(".fn-paper").evaluate((el)=>getComputedStyle(el).backgroundColor) };
    case "emptyQA":
      await area.getByRole("combobox",{name:"访问模式"}).selectOption("read");
      return { readOnly:await area.getByRole("status").innerText(), creationAvailable:await button("创建校样").count() };
  }
}
async function operateUpdated(area, page, id, avoid) {
  const btn=(name)=>area.getByRole("button",{name,exact:true});
  const click=(name)=>btn(name).click();
  const output=()=>area.locator("output").innerText();
  const check=(name)=>area.getByRole("checkbox",{name}).check();
  const choose=(name,value)=>area.getByRole("combobox",{name}).selectOption(value);
  const fill=(name,value)=>area.getByRole("textbox",{name,exact:true}).fill(value);
  const bg=(selector)=>area.locator(selector).first().evaluate(node=>getComputedStyle(node).backgroundColor);
  switch(id.split("/")[1]){
    case "map-wxad-facing-agents-and-designers-6":
      await choose("批注对象","cover"); await fill("走查意见","校验对象与批注");
      await click("记录 DOM 锚点"); await click("重排对象");
      return {anchor:await output()};
    case "map-wxad-small-p-3":
      await click("卷号签");await click("切换窄画布");await click("让对方核对");
      return {message:await output(),pointedAt:await area.locator("[data-indicated=true]").count()};
    case "map-wxad-font-family-8":
      await choose("宿主阅读风格","system");
      return {family:await area.locator("p").last().evaluate(node=>getComputedStyle(node).fontFamily)};
    case "book-choose-fonts": {
      const read=()=>area.locator(".qdecision-fonts").evaluate(node=>[getComputedStyle(node).fontFamily,getComputedStyle(node).fontSize]);
      const body=await read();
      await choose("实际用字号","title");
      return {body,title:await read(),readingScale:await output()};
    }
    case "map-wxad-springen-16": {
      const getTip=()=>page.getByRole("tooltip").getAttribute("data-shell");
      await btn("原寸").focus();const first=await getTip();
      await btn("适配").focus();const last=await getTip();
      await btn("适配").press("Escape");await expect(page.getByRole("tooltip")).toHaveCount(0);
      return {shells:[first,last]};
    }
    case "map-emil-7-practical-animation-tips-4": {
      await page.mouse.move(30,30);await btn("原寸").hover();
      await expect(area.locator("output")).toContainText("原寸");
      await expect(page.getByRole("tooltip")).toHaveText(/原寸/);
      const first=await output();await btn("放大").hover();
      await expect(area.locator("output")).toContainText("放大");
      await expect(page.getByRole("tooltip")).toHaveText(/放大/);
      return {delays:[first,await output()]};
    }
    case "map-emil-agents-with-taste-2":
      await check("窄画布");await click("发送报价");
      await area.getByRole("textbox").fill("核对主按钮与暂存");
      await click("保存评审记录");return {replayTrace:await output()};
    case "map-emil-developing-taste-3":
      await check("窄栏");await click("标为已读");await click("测量下一条的位置");
      return {reflow:await output()};
    case "map-emil-train-your-judgement-9":
      if(avoid){ await btn("开合 A").press("Enter");await btn("开合 A").press("Enter"); }
      else{await btn("同时开合 A / B").press("Enter");await btn("同时开合 A / B").press("Enter");}
      return {observations:await area.getByRole("list",{name:"最近四次观察"}).innerText()};
    case "compact-action-card":
      await click("规格");await click("确认校样");await click("撤回确认");
      return {card:await area.locator("article").innerText(),weights:await area.locator("article button").evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).backgroundColor))};
    case "book-card-spacing-depth":
      await check("从承托面抬起");await click("查看说明");
      return {shadow:await area.locator("article").evaluate(node=>getComputedStyle(node).boxShadow),text:await area.locator("article").innerText()};
    case "book-feature-first":
      const initialForm=await btn("安排校对").isVisible();
      if(avoid)await click("预约");
      await fill("预约对象","封面");await area.getByLabel("预约日期").fill("2026-12-09");await click("安排校对");
      return {initialForm,booking:await area.locator("li").innerText()};
    case "book-empty-state":
      const initialTitle=await area.locator(".q-empty-blank strong").innerText();
      await click(avoid?"管理列表":"创建第一份校样");
      const focus=await area.getByRole("textbox",{name:"校样名称"}).evaluate(node=>node===document.activeElement);
      await fill("校样名称","独立首条");await click("添加校样");
      return {initialTitle,focus,record:await area.locator("li").innerText()};
    case "book-empty":
      await click(avoid?"新建校样":"登记第一份校样");
      await fill("校样名称","滤镜");await click("添加校样");
      await area.getByRole("searchbox").fill("无匹配");
      if(!avoid)await click("清除筛选");
      return {emptyRecovery:await area.locator("li").allTextContents()};
    case "book-defer-detail":
      await choose("版面结构","stack");
      return {wireframe:await area.locator("[data-layout]").getAttribute("data-layout"),decoration:await area.locator("[data-layout]").getAttribute("data-decoration")};
    case "book-personality":
      await choose("工作室语气","precise");return {personality:await area.locator("article").getAttribute("data-personality"),background:await bg("article")};
    case "book-empty-path":
      await check("模拟查看权限");
      return {permission:await area.locator(".q-empty-blank strong").innerText(),canCreate:await btn("选择导入文件").count()};
    default: throw new Error(id);
  }
}

async function reviewGroup(key, ids) {
  const dir=folder+"/"+key;
  fs.mkdirSync(dir,{recursive:true});
  const context=await browser.newContext({viewport:{width:1280,height:850},recordVideo:{dir,size:{width:992,height:680}}});
  const page=await context.newPage();
  page.setDefaultTimeout(4200);
  try {
    for(const id of ids) {
      const entry=entries.find((entry)=>entry.id===id);
      const manifest=await fetch(new URL(entry.manifestPath,site)).then((response)=>response.json());
      for(const variant of ["recommended","avoid","comparison"]){
        const ex=manifest[variant+"Examples"][0];
        const result={ group:key,id,variant,source:ex.path };
        try {
          await page.goto(new URL(ex.path,site).href);
          const stage=page.locator(".stage-content");
          const sides=variant==="comparison"?stage.locator(".comparison-grid > section"):stage;
          const n=variant==="comparison"?2:1;
          result.behavior=[];
          for(let index=0;index<n;index+=1){
            const area=sides.nth(index);
            const avoid=variant==="avoid" || index===1;
            let outcome;
            if(revision==="updated" && id==="recipe/book-empty-state") {
              const button=(name)=>area.getByRole("button",{name,exact:true});
              const filtersAtEmpty=await area.getByRole("searchbox").count();
              await button("导入").click();await button("取消当前操作").click();await button("新建").click();
              await area.getByRole("textbox",{name:"校样名称"}).fill("已确认校样");await button("添加校样").click();
              outcome={filtersAtEmpty,importCancelled:await area.locator("input[type=file]").count()===0,created:await area.locator("li").innerText()};
            } else outcome=revision==="updated"?await operateUpdated(area,page,id,avoid):await operate(key,area,avoid);
            result.behavior.push(outcome);
          }
          result.signature=crypto.createHash("sha256").update(JSON.stringify(result.behavior)).digest("hex");
          result.screenshot=dir+"/"+id.replace("/","--")+"-"+variant+".png";
          await page.screenshot({path:result.screenshot});
        } catch(error) {
          result.error=error.message.split("\n").slice(0,4).join("\n");
        }
        rows.push(result);
      }
    }
  } finally {
    const video=page.video();
    await context.close();
    await video.saveAs(dir+"/interaction.webm");
    await video.delete();
  }
}
try {
  const work=Object.entries(groups).filter(([key])=>!filter.length || filter.includes(key));
  await Promise.all(Array.from({length:3},async()=>{for(let pair;(pair=work.shift());)await reviewGroup(...pair);}));
  const summarized=Object.entries(groups).map(([name,ids])=>{
    const compared=["recommended","avoid","comparison"].map((variant)=>{
      const selection=rows.filter((row)=>row.group===name&&row.variant===variant);
      return {variant,replayed:selection.length,failures:selection.filter((row)=>row.error).length,signatures:[...new Set(selection.map((row)=>row.signature).filter(Boolean))]};
    });
    return {group:name,ids,compared};
  });
  fs.writeFileSync(folder+"/run.json",JSON.stringify({site,browser:browser.version(),rows,groups:summarized},null,2)+"\n");
  console.log(JSON.stringify(summarized,null,2));
} finally {
  await browser.close();
}
