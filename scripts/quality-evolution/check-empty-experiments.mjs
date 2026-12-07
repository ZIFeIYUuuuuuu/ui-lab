import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium, expect } from "@playwright/test";

const base = process.argv[2] || "http://127.0.0.1:5193/";
const root = "reports/quality-evolution";
const specs = JSON.parse(fs.readFileSync(root + "/empty-experiments.json"));
const index = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const output = process.argv[3] || root + "/evidence/empty-experiments";
fs.mkdirSync(output, { recursive: true });
const firstImported = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"))[0].name;
const importName = "catalog/knowledge-index.json";

const scenarios = {
  "principle/book-feature-first": async (lab, avoid) => {
    const object = lab.getByRole("textbox", { name: "预约对象" });
    assert.equal(await object.count(), avoid ? 0 : 1);
    if (avoid) await lab.getByRole("button", { name: "预约" }).click();
    await object.fill("春季试印");
    await lab.getByLabel("预约日期").fill("2026-12-22");
    await lab.getByRole("button", { name: "安排校对" }).press("Enter");
    await expect(lab.getByText("春季试印 · 2026-12-22")).toBeVisible();
    return { initiallyVisible: !avoid, submitted: true };
  },
  "principle/book-empty-state": async (lab, avoid) => {
    await lab.getByRole("button", {name: avoid ? "管理列表" : "创建第一份校样"}).click();
    const name = lab.getByRole("textbox", {name:"校样名称"});
    await expect(name).toBeFocused();
    await name.fill("黑白封面");
    await lab.getByRole("button", {name:"添加校样"}).click();
    await expect(lab.getByText("黑白封面")).toBeVisible();
    await expect(lab.getByRole("status")).toContainText("已建立校样");
    return { initialAction: avoid ? "管理列表" : "创建第一份校样", submitted:true };
  },
  "pattern/book-empty": async (lab, avoid) => {
    await lab.getByRole("button",{name:avoid?"新建校样":"登记第一份校样"}).click();
    await lab.getByRole("textbox",{name:"校样名称"}).fill("线装签样");
    await lab.getByRole("button",{name:"添加校样"}).click();
    await lab.getByRole("searchbox").fill("无匹配内容");
    assert.equal(await lab.getByRole("button",{name:"清除筛选"}).count(),avoid?0:1);
    await expect(lab.getByText(avoid?"无可用结果":"没有符合筛选的校样")).toBeVisible();
    if (avoid) await lab.getByRole("searchbox").fill("");
    else await lab.getByRole("button",{name:"清除筛选"}).click();
    await expect(lab.getByText("线装签样")).toBeVisible();
    return { recovery:avoid?"手工清空输入":"空状态清除筛选" };
  },
  "quality-rule/book-empty-path": async (lab, avoid) => {
    const permission = lab.getByRole("checkbox",{name:"模拟查看权限"});
    await permission.check();
    await expect(lab.getByText(avoid?"暂无内容":"只有查看权限")).toBeVisible();
    await permission.uncheck();
    await lab.getByRole("button",{name:avoid?"返回操作":"选择导入文件"}).click();
    const file = lab.getByLabel("校样名称 JSON");
    await file.setInputFiles(importName);
    await expect(lab.getByRole("status")).toContainText("已导入");
    await expect(lab.getByText(firstImported,{exact:true})).toBeVisible();
    await file.setInputFiles("README.md");
    await expect(lab.getByText(avoid?"暂无内容":"文件导入失败")).toBeVisible();
    await expect(lab.getByText(firstImported,{exact:true})).toBeVisible();
    await file.setInputFiles(importName);
    await expect(lab.getByRole("status")).toContainText("已导入");
    await lab.getByRole("searchbox").fill("找不到的校样");
    await expect(lab.getByText(avoid?"暂无内容":"未找到匹配的校样")).toBeVisible();
    if (avoid) await lab.getByRole("searchbox").fill("");
    else await lab.getByRole("button",{name:"清除筛选"}).click();
    await expect(lab.getByText(firstImported,{exact:true}).first()).toBeVisible();
    return { retained:firstImported, failureExposed:!avoid, restored:true };
  },
  "recipe/book-empty-state": async (lab, avoid) => {
    assert.equal(await lab.getByRole("searchbox").count(),avoid?1:0);
    await lab.getByRole("button",{name:"导入",exact:true}).click();
    const file=lab.getByLabel("本地名称文件");
    await file.setInputFiles("README.md");
    await expect(lab.getByRole("alert")).toContainText("没有添加新校样");
    await lab.getByRole("button",{name:"取消当前操作"}).click();
    await lab.getByRole("button",{name:"新建",exact:true}).click();
    await lab.getByRole("textbox",{name:"校样名称"}).fill("第一次合订");
    await lab.getByRole("button",{name:"添加校样"}).click();
    await expect(lab.getByRole("listitem").filter({ hasText:"第一次合订" })).toBeVisible();
    assert.equal(await lab.getByRole("searchbox").count(),1);
    assert.equal(await lab.getByRole("button",{name:"新建",exact:true}).count(),avoid?1:0);
    await lab.getByRole("searchbox").fill("无法命中");
    await lab.getByRole("button",{name:"返回完整列表"}).click();
    await expect(lab.getByRole("listitem").filter({ hasText:"第一次合订" })).toBeVisible();
    return { invalidFile:"README.md", recovered:true, prematureControls:avoid };
  },
};
const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: {width:960,height:850},
  recordVideo: {dir:output},
});
const page = await context.newPage();
const errors = [];
const results = [];
page.on("pageerror",error=>errors.push(error.message));
try {
  for (const spec of specs) {
    const unit = JSON.parse(fs.readFileSync(index.find(row=>row.id===spec.id).manifestPath));
    for (const variant of ["recommended","avoid","comparison"]) {
      try {
        await page.goto(new URL(unit[variant+"Examples"][0].path,base).href);
        const labs=page.locator(".stage-content .fn-lab");
        const count=variant==="comparison"?2:1;
        const metrics=[];
        for(let n=0;n<count;n++) {
          const lab = labs.nth(n);
          await lab.waitFor({ state:"visible" });
          metrics.push(await scenarios[spec.id](lab,variant==="avoid"||n===1));
        }
        if(variant==="comparison") await page.screenshot({path:output+"/"+spec.id.replace("/","--")+".png"});
        results.push({id:spec.id,variant,status:"PASS",metrics});
      } catch(error) {
        results.push({id:spec.id,variant,status:"FAIL",error:error.stack});
      }
    }
  }
} finally {
  fs.writeFileSync(output+"/results.json",JSON.stringify({base,browser:browser.version(),results,errors},null,2)+"\n");
  const video=page.video();
  await context.close();
  await video.saveAs(output+"/interaction.webm");
  await video.delete();
  await browser.close();
  if(results.some(row=>row.status==="FAIL")||errors.length) process.exitCode=1;
}
