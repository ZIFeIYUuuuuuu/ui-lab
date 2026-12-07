import fs from "node:fs";
import path from "node:path";
import { chromium, expect } from "@playwright/test";

const base = process.env.QUALITY_URL || "http://127.0.0.1:5193";
const output = process.env.QUALITY_IMPLEMENTATION_EVIDENCE || "reports/quality-evolution/evidence/iteration-1-cases";
const index = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const browser = await chromium.launch({ channel: "chrome" });
fs.mkdirSync(output,{recursive:true});
const cases = {};

// All operations use the rendered knowledge unit in a real browser.
function observe(id, actions, check) { cases[id]={actions,check}; }

observe("principle/book-type-scale", [["select","核对文字角色","版次"]], async (s,a)=>expect(s.getByRole("status")).toContainText(a?"18 px":"12 px"));
observe("principle/book-line-length", [["fill","容器宽度","660"]], async(s,a)=>{
  const max=await s.locator("article p").evaluate(el=>getComputedStyle(el).maxWidth);
  a?expect(max).toBe("none"):expect(Number.parseFloat(max)).toBeLessThan(600);
  await expect(s.getByRole("status")).toContainText("个字符");
});
observe("principle/book-baseline", [["click","标出母线"]], async(s,a)=>expect(s.locator(".typ-baseline-row")).toHaveCSS("align-items",a?"center":"baseline"));
observe("principle/book-line-height", [["click","窄列"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"19.0":"25.5"));
observe("principle/book-link-emphasis", [["click","校样注记"]], async(s,a)=>{await expect(s.locator("a")).toHaveCSS("text-decoration-line",a?"none":"underline");await expect(s.getByRole("status")).toContainText("批注记录")});
observe("pattern/book-baseline", [["click","加入长标题"],["fill","容器宽度","180"]], async(s,a)=>{await expect(s.locator(".typ-baseline-row")).toHaveCSS("flex-wrap",a?"nowrap":"wrap");await expect(s.locator(".typ-baseline-row")).toContainText("重新检查装订说明")});
observe("quality-rule/book-text-rhythm", [["click","放大正文"],["fill","容器宽度","215"]], async(s,a)=>{await expect(s.locator("p")).toHaveCSS("font-size","22px");await expect(s.getByRole("status")).toContainText("首行")});
observe("recipe/book-type-hierarchy", [["select","面板密度","compact"],["click","长正文"]], async(s,a)=>expect(s.locator("article h3")).toHaveCSS("font-size",a?"18px":"21px"));

observe("principle/book-importance", [["click","交付任务"]], async(s,a)=>expect(s.locator(".qh-metric[data-prominent=true]")).toHaveCount(a?2:1));
observe("principle/book-size-weight", [["fill",/标题尺寸/,"26"]], async(s,a)=>expect(s.locator(".qh-weight p")).toHaveCSS("font-size",a?"26px":"16px"));
observe("principle/book-deemphasis", [["click","查看背景"]], async(s,a)=>{await expect(s.locator(".qh-deemphasis")).toContainText("周二复核");await expect(s.locator(".qh-context").first()).toHaveCSS("font-weight",a?"760":"400")});
observe("principle/book-action-semantics", [["click","开始配置"]], async(s,a)=>expect(s.getByRole("button",{name:"确认印刷"})).toHaveAttribute("data-priority",a?"quiet":"primary"));
observe("pattern/book-hierarchy", [["click","看签字条件"]], async(s,a)=>{await expect(s.getByRole("button",{name:"收起条件"})).toHaveAttribute("data-priority",a?"primary":"quiet");await expect(s.locator("p").last()).toContainText("翻折")});
observe("quality-rule/book-action-weight", [["click","最后校对阶段"],["click","检查强调位"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"2 个":"1 个"));
observe("recipe/book-button-hierarchy", [["click","保存更改"],["click","确认保存"]], async(s)=>expect(s.getByRole("status")).toContainText("更改已保存"));

observe("principle/book-start-spacious", [["click","缩紧工单"],["click",/正文排版/]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"4px":"10px"));
observe("principle/book-spacing-scale", [["select","工单密度","large"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"26px":"16px"));
observe("principle/book-spacing-group", [["select","当前检查","正文"]], async(s,a)=>expect(s.locator(".qspace-facts")).toHaveCSS("row-gap",a?"7px":"18px"));
observe("pattern/book-spacing-groups", [["click","校样可读后提醒"],["select","导出","SVG"]], async(s)=>expect(s.getByRole("status")).toContainText("已选择 SVG · 开启提醒"));
observe("quality-rule/book-group-spacing", [["click","测量分组间距"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"需要检查标注归属":"组间更明显"));
observe("recipe/book-form-spacing", [["click","保存交付信息"],["fill","收件人","印刷工作组"],["fill","交付邮箱","print@example.org"],["click","保存交付信息"]], async(s)=>expect(s.getByRole("status")).toContainText("已保存"));
observe("principle/book-fit-content", [["fill","工单编号","03"],["fill","容器宽度","660"]], async(s)=>expect(s.getByRole("status")).toContainText("书脊压纹"));
observe("principle/book-grid-width", [["fill","容器宽度","218"],["click","交付记录"]], async(s,a)=>{await expect(s.locator("h3")).toHaveText("交付记录");const overflow=await s.locator(".qspace-grid").evaluate(e=>e.scrollWidth>e.clientWidth);expect(overflow).toBe(a)});
observe("pattern/book-width-fit", [["click","长翻译标签"],["fill","容器宽度","200"]], async(s,a)=>{await expect(s.locator("h3")).toContainText("核对最后一次");expect(await s.locator(".qspace-stage").evaluate(e=>e.scrollWidth>e.clientWidth)).toBe(a)});
observe("quality-rule/book-responsive-width", [["fill","容器宽度","210"]], async(s,a)=>{if(a) await expect(s.getByRole("status")).toContainText(/溢出 [1-9]\d+px/);else await expect(s.getByRole("status")).toContainText("溢出 0px") });

observe("principle/book-light-direction", [["select","环境光来自","right"]], async(s,a)=>expect(s.locator(".qdepth-board")).toHaveCSS("--recess-x",a?"1":"-1"));
observe("principle/book-elevation", [["select","表面的职责","flat"]], async(s,a)=>{await expect(s.getByRole("status")).toContainText("平铺");if(!a)await expect(s.locator(".qdepth-flier")).toHaveCSS("box-shadow","none")});
observe("principle/book-two-shadows", [["click","接触阴影"]], async(s,a)=>expect(s.locator(".qdepth-folio")).toHaveCSS("box-shadow",/\b0px (?:2|9)px (?:6|18)px/));
observe("pattern/book-light-profile", [["click","模拟压印"]], async(s,a)=>{const val=await s.locator(".qdepth-push").evaluate(e=>getComputedStyle(e).boxShadow);expect(val.includes("inset")).toBe(!a)});
observe("pattern/book-elevation", [["click","查看导出信息"]], async(s,a)=>{const val=await s.locator(".qdepth-overlay").evaluate(e=>getComputedStyle(e).boxShadow);expect(val!=="none").toBe(!a)});
observe("quality-rule/book-depth-scale", [["click","深色承托面"],["click","读取三层投影"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"1 种":"3 种"));
observe("principle/book-overlap", [["click","将新一卷连接成连续封面"],["click","将新一卷连接成连续封面"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"完全位于内容区":"跨过上下边界"));
observe("pattern/book-layered", [["select","证稿签","锁线"]], async(s,a)=>{await expect(s.getByRole("status")).toContainText("锁线");await expect(s.locator(".qdepth-ticket")).toHaveCSS("position",a?"static":"absolute")});

observe("principle/book-image-contrast", [["fill","垂直焦点","80"]], async(s,a)=>expect(s.locator("figcaption")).toHaveCSS("background-color",a?"rgba(19, 26, 22, 0)":"rgba(19, 26, 22, 0.86)"));
observe("principle/book-user-media", [["files","替换用户图片","public/grace-hopper.jpg"],["select","容器比例","16 / 9"]], async(s,a)=>{await expect(s.locator("img")).toHaveAttribute("src",/^blob:/);await expect(s.locator("figure")).toHaveCSS("aspect-ratio",a?"auto":"16 / 9")});
observe("pattern/book-image-surface", [["select","图片容器","square"],["click","传记"]], async(s)=>expect(s.locator("figcaption")).toContainText("Harvard Mark I"));
observe("quality-rule/book-media-crop", [["select","裁切比例","1 / 1"],["fill","垂直焦点","30"],["click","采样文字底纹"]], async(s,a)=>{await expect(s.getByRole("status")).toContainText("白字对比");const ratio=Number((await s.getByRole("status").innerText()).match(/对比 (\d+\.\d+)/)?.[1]);expect(ratio>4.5).toBe(!a)});
observe("recipe/book-image-contrast", [["fill","标题文字","项目史人物"],["click","收藏档案"]], async(s)=>{await expect(s.getByRole("status")).toContainText("已收藏");await expect(s.locator("figcaption")).toContainText("项目史人物")});

observe("principle/book-enrich-defaults", [], async(s,a)=>{const control=a?s.getByRole("button"):s.getByRole("checkbox");await control.press("Space");await expect(s.getByRole("status")).toContainText("已核对方向")});
observe("principle/book-accent-border", [["click","四色"]], async(s,a)=>expect(s.locator(".qdetail-edge[data-accent=true]")).toHaveCount(a?3:1));
observe("principle/book-background-treatment", [["click","显示长说明"]], async(s)=>expect(s.locator(".qdetail-texture")).toContainText("折页方向"));
observe("principle/book-fewer-borders", [["click","查看历史"]], async(s,a)=>{await expect(s.locator(".qdetail-border-list")).toContainText("修改字距");await expect(s.locator(".qdetail-border-list section").last()).toHaveCSS("border-top-width",a?"1px":"0px")});
observe("pattern/book-accent", [["click","确认黄色墨位"]], async(s)=>expect(s.getByRole("heading")).toHaveText("黄色墨位通过"));
observe("pattern/book-quiet-separation", [["select","列表密度","compact"]], async(s)=>expect(s.locator(".qdetail-inventory")).toHaveAttribute("data-density","compact"));
observe("principle/book-readable-alignment", [["click","数量降序"]], async(s,a)=>{const column=s.locator("tbody tr").first().locator("td").last();await expect(column).toHaveText("340");await expect(column).toHaveCSS("text-align",a?"left":"right")});
observe("quality-rule/book-table-scan", [["click","读数量列实际对齐"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"仍左对齐":"统一尾对齐"));
observe("recipe/book-table-hierarchy", [["click","小视窗密度"],["click","数量"],["click","数量"]], async(s)=>{await expect(s.getByRole("columnheader",{name:"数量"})).toHaveAttribute("aria-sort","descending");await expect(s.locator("tbody tr").first()).toContainText("340")});
observe("quality-rule/book-field-inset", [["click","深色表面"],["click","检查边界"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"没有凹入线索":"具备向内边界"));
observe("recipe/book-input-inset", [["click","核对编码"],["fill","版次编码","SU-14"],["click","核对编码"],["click","交付已锁定"]], async(s)=>{await expect(s.getByRole("textbox",{name:"版次编码"})).toBeDisabled();await expect(s.getByRole("status")).toContainText("编码已记录")});

observe("principle/map-wxad-facing-agents-and-designers-6", [["click","记录 DOM 锚点"],["click","重排对象"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"→ 卷号签":"→ 印刷正文"));
observe("principle/map-wxad-small-p-3", [["click","卷号签"],["click","切换窄画布"],["click","让对方核对"]], async(s,a)=>expect(s.getByRole("status")).toContainText(a?"看看这里":"卷号签"));
observe("principle/map-wxad-font-family-8", [["select","宿主阅读风格","system"]], async(s,a)=>expect(s.locator("p")).toHaveCSS("font-family",a?"Courier, monospace":"system-ui, sans-serif"));
observe("principle/book-choose-fonts", [["select","实际用字号","title"],["select","实际用字号","body"]], async(s,a)=>expect(s.locator("p")).toHaveCSS("font-family",a?"Baskerville, Georgia, serif":"system-ui, sans-serif"));
observe("principle/map-wxad-quality-of-ui-4", [["click","编辑同一份表格"],["click","发送邮件"]], async(s,a)=>{await expect(s.getByRole("status")).toContainText("发送邮件");await expect(s.locator(".qdecision-trade")).toHaveAttribute("data-grouped",String(a))});
observe("pattern/map-wxad-springen-6", [], async(s,a)=>{
  await s.getByRole("button",{name:"发布"}).hover();
  await s.getByRole("button",{name:"审稿"}).press("Space");
  await expect(s.getByRole("status")).toContainText("审稿");
  await expect(s.locator(".qdecision-runner")).toHaveCount(a?0:1);
});
observe("recipe/compact-action-card", [["click","规格"],["click","确认校样"],["click","撤回确认"]], async(s)=>{await expect(s.locator("p")).toContainText("B6");await expect(s.getByRole("status")).toContainText("等待确认")});
observe("recipe/book-card-spacing-depth", [["click","从承托面抬起"],["click","查看说明"]], async(s,a)=>{await expect(s.locator(".qdecision-structure")).toHaveAttribute("data-raised",String(!a));await expect(s.locator(".qdecision-structure")).toContainText("接触阴影")});
observe("principle/book-defer-detail", [["select","版面结构","stack"]], async(s,a)=>expect(s.locator(".qdecision-wireframe")).toHaveAttribute("data-decoration",String(a)));
observe("principle/book-personality", [["select","工作室语气","precise"]], async(s,a)=>{await expect(s.locator(".qdecision-voice h3")).toHaveText("印次确认");await expect(s.locator(".qdecision-voice")).toHaveCSS("font-family",a?"monospace":"system-ui, sans-serif")});

observe("pattern/map-wxad-springen-16", [], async(s,a,p)=>{
  await s.getByRole("button",{name:"原寸"}).hover();const tip=p.getByRole("tooltip");await expect(tip).toBeVisible();
  const original=await tip.getAttribute("data-shell");
  await s.getByRole("button",{name:"放大"}).hover();
  await expect(tip).toContainText("放大");expect(await tip.getAttribute("data-shell")===original).toBe(!a);
  await s.getByRole("button",{name:"适配"}).focus();
  await p.keyboard.press("Escape");await expect(tip).toHaveCount(0);
});
observe("interaction/map-emil-7-practical-animation-tips-4", [], async(s,a,p)=>{
  await s.getByRole("button",{name:"原寸"}).hover();const tip=p.getByRole("tooltip");await expect(tip).toContainText("原寸");
  await s.getByRole("button",{name:"放大"}).hover();await expect(tip).toContainText("放大");
  const wait=Number((await s.getByRole("status").innerText()).match(/(\d+) ms/)[1]);expect(wait>300).toBe(a);
});
observe("pattern/map-wxad-drawer-6", [["click","打开流程面板"]], async(s,a,p)=>{
  const dialog=p.getByRole("dialog");await dialog.getByRole("button",{name:"协作检查"}).press("Space");
  await expect(dialog.getByRole("status")).toContainText(a?"90%":"62%");
  await dialog.getByRole("button",{name:"关闭面板"}).click();
});
observe("pattern/map-emil-building-a-drawer-component-10", [["click","打开交付说明"]], async(s,a,p)=>{
  const dialog=p.getByRole("dialog");await dialog.getByRole("button",{name:"展开长说明"}).press("Space");
  await expect(dialog.getByRole("status")).toHaveText(a?"当前停靠 82%":"当前停靠 39%");
  await dialog.getByRole("button",{name:"切换停靠层级"}).press("Space");
  await expect(dialog.getByRole("status")).toHaveText(a?"当前停靠 39%":"当前停靠 82%");
});
observe("pattern/map-emil-building-a-toast-component-4", [], async(s,a,p)=>{
  for(let i=0;i<3;i++) await s.getByRole("button",{name:"添加通知"}).click();
  await expect(s.locator("[data-sonner-toast][data-removed=false]")).toHaveCount(3);
  await s.getByRole("button",{name:"展开通知栈"}).click();
  await p.waitForTimeout(450);
  await s.getByRole("button",{name:"检查通知位置"}).click();
  await expect(s.getByRole("status").first()).toContainText(a?"仍有重叠":"分开排列");
  await s.locator("button[data-close-button]").first().press("Space");
  await expect(s.locator("[data-sonner-toast][data-removed=false]")).toHaveCount(2);
});

const filters=process.argv.slice(2);
const queue=Object.entries(cases).filter(([id])=>!filters.length||filters.some(filter=>id.includes(filter)));
const results=[];
const comparison = process.env.QUALITY_CASE_COMPARISON === "1";
async function run(){
  for(let item; (item=queue.shift());){
    const [id,scenario]=item;
    const row=index.find(row=>row.id===id);
    const manifest=JSON.parse(fs.readFileSync(row.manifestPath));
    for(const variant of ["recommended","avoid"]){
      const context=await browser.newContext({viewport:comparison ? {width:1280,height:790} : {width:860,height:690},recordVideo:{dir:output}});
      const page=await context.newPage(), logs=[];
      page.setDefaultTimeout(4500);
      page.on("pageerror",error=>logs.push({type:"pageerror",message:error.message}));
      const routeVariant=comparison ? "comparison" : variant;
      const stem=id.replace("/","--")+"--"+routeVariant+(comparison ? "--"+variant : "");
      try {
        const route=base+"/"+manifest[routeVariant+"Examples"][0].path;
        await page.goto(route);
        const scope=comparison ? page.locator(".comparison-grid > section").nth(variant === "avoid" ? 1 : 0) : page;
        const stage=scope.locator(".fn-lab");
        await stage.waitFor();
        for(const [operation,label,value] of scenario.actions){
          if(operation==="click") {
            const button=stage.getByRole("button",{name:label,exact:typeof label==="string"});
            const link=stage.getByRole("link",{name:label,exact:typeof label==="string"});
            if(await button.count()) await button.first().click();
            else if(await link.count()) await link.first().click();
            else await stage.getByLabel(label,{exact:typeof label==="string"}).first().click();
          } else {
            const startsWith=typeof label==="string" ? new RegExp("^"+label) : label;
            const field=operation==="select" ? stage.getByRole("combobox",{name:startsWith}).first() : stage.getByLabel(label,{exact:typeof label==="string"}).first();
            if(operation==="fill")await field.fill(value);
            else if(operation==="select")await field.selectOption(value);
            else if(operation==="files")await field.setInputFiles(value);
          }
        }
        await scenario.check(stage, variant==="avoid",page);
        expect(logs).toEqual([]);
        await page.screenshot({path:path.join(output,stem+".png")});
        results.push({id,variant,routeVariant,status:"PASS",steps:scenario.actions.map(action=>[action[0],String(action[1]),action[2]]),logs});
      }catch(error){
        if(!page.isClosed()) await page.screenshot({path:path.join(output,stem+"--failure.png")}).catch(()=>{});
        results.push({id,variant,routeVariant,status:"FAIL",error:String(error),logs});
        console.error(id,variant,String(error).split("\n")[0]);
      }finally{
        const video=page.video();await context.close();await video.saveAs(path.join(output,stem+".webm"));await video.delete();
      }
    }
  }
}
try {
  await Promise.all(Array.from({length:3},run));
} finally {
  await browser.close();
  fs.writeFileSync(path.join(output,"results.json"),JSON.stringify(results,null,2)+"\n");
}
console.log(JSON.stringify({passed:results.filter(x=>x.status==="PASS").length,failed:results.filter(x=>x.status==="FAIL").length}));
process.exitCode=results.some(x=>x.status==="FAIL")?1:0;
