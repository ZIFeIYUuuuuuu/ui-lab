import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium, expect } from "@playwright/test";

const base = process.argv[2] || "http://127.0.0.1:5193/";
const reportPath = "reports/quality-evolution";
const specs = JSON.parse(fs.readFileSync(reportPath + "/color-experiments.json"));
const rows = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const outputPath = process.argv[3] || reportPath + "/evidence/color-experiments";
fs.mkdirSync(outputPath, { recursive: true });

const scenarios = {
  "principle/book-colored-bg": async (lab, avoid) => {
    const tone = lab.locator("[data-tone]");
    const initial = await tone.evaluate(el => getComputedStyle(el).color);
    await lab.getByRole("combobox", { name: "面板底色" }).selectOption("暖沙");
    const updated = await tone.evaluate(el => getComputedStyle(el).color);
    assert.equal(initial === updated, avoid);
    return { initial, updated };
  },
  "principle/book-hsl-control": async (lab, avoid) => {
    await lab.getByRole("combobox", { name: "单轴调整" }).selectOption("饱和度");
    const before = await lab.locator("output").innerText();
    await lab.getByRole("slider").press("End");
    const after = await lab.locator("output").innerText();
    assert.notEqual(before, after);
    assert.match(after, avoid ? /^rgb\(111, 255, 128\)$/ : /^hsl\(157 100% 50%\)$/);
    return { before, after };
  },
  "principle/book-predefine-shades": async (lab, avoid) => {
    await lab.getByRole("combobox", { name: "高亮参照角色" }).selectOption("边界");
    const before = await lab.locator("output").innerText();
    await lab.getByRole("slider", { name: "产品要求的主色相" }).press("Home");
    const after = await lab.locator("output").innerText();
    assert.equal(before === after, avoid);
    return { before, after };
  },
  "principle/book-contrast": async (lab, avoid) => {
    const before = await lab.locator("output").innerText();
    await lab.getByRole("combobox", { name: "实际底板" }).selectOption("覆在墨绿面板上");
    const changed = await lab.locator("output").innerText();
    assert.notEqual(before, changed);
    await lab.getByRole("slider", { name: "局部底色明度" }).press("Home");
    const dark = await lab.locator("output").innerText();
    assert.match(dark, avoid ? /低于/ : /达到/);
    return { before, changed, dark };
  },
  "quality-rule/book-theme-contrast": async (lab, avoid) => {
    const before = await lab.locator("output").innerText();
    assert.match(before, avoid ? /阈值 3:1/ : /阈值 4.5:1/);
    await lab.getByRole("combobox").selectOption("粗体标题 19px / 700");
    const after = await lab.locator("output").innerText();
    assert.match(after, /阈值 3:1/);
    assert.equal(before.split(" · ")[0], after.split(" · ")[0]);
    return { before, after };
  },
  "principle/book-palette-families": async (lab, avoid) => {
    const panel = lab.locator(".q-color-surface");
    const before = await panel.evaluate(el=>getComputedStyle(el).backgroundColor);
    await lab.getByRole("combobox").selectOption("品牌");
    const after = await panel.evaluate(el=>getComputedStyle(el).backgroundColor);
    await expect(panel).toContainText("准备发布校样");
    assert.equal(before===after, avoid);
    return { before, after };
  },
  "pattern/book-palette": async (lab, avoid) => {
    await lab.getByRole("combobox", { name: "照明主题" }).selectOption("低光");
    const colors = await lab.locator(".q-color-surface").evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).backgroundColor));
    assert.equal(colors[0]===colors[1],!avoid);
    assert.notEqual(colors[0],colors[2]);
    return { colors };
  },
  "recipe/book-color-scale": async (lab, avoid) => {
    const list = lab.locator("dl");
    const before = await list.innerText();
    await lab.getByRole("combobox", {name:"送印组件状态"}).selectOption("送印失败");
    await expect(lab.getByText("保留草稿，请检查纸张库存")).toBeVisible();
    const after = await list.innerText();
    assert.equal(before===after,avoid);
    return { before, after };
  },
  "principle/book-redundant-state": async (lab, avoid) => {
    await lab.getByRole("checkbox",{name:"灰度查看"}).check();
    await lab.getByRole("button",{name:"通过封面"}).click();
    const before=await lab.locator(".q-state-badge").innerText();
    await lab.getByRole("button",{name:"退回目录"}).click();
    const after=await lab.locator(".q-state-badge").innerText();
    assert.equal(before===after,avoid);
    return { before, after };
  },
  "quality-rule/book-role-colors": async (lab, avoid) => {
    await lab.getByRole("combobox",{name:"核查状态角色"}).selectOption("警示");
    await lab.getByRole("checkbox",{name:"灰度查看"}).check();
    const badge=lab.locator("[data-sampled=true] .q-state-badge");
    await expect(badge).toContainText(avoid?"状态":"需修改");
    const tones=await lab.locator(".q-state-badge").evaluateAll(nodes=>nodes.map(node=>node.dataset.tone));
    assert.equal(new Set(tones).size,avoid?1:3);
    return { tones };
  },
  "quality-rule/book-active-nav": async (lab, avoid) => {
    await lab.getByRole("checkbox",{name:"灰度查看"}).check();
    const link=lab.getByRole("link",{name:"纸样记录"});
    await link.focus();
    assert.notEqual(await link.getAttribute("aria-current"),"page");
    await link.press("Enter");
    assert.equal(await link.getAttribute("aria-current"),avoid?null:"page");
    await expect(lab.getByText("可以审核 A4、A5 与加厚纸样。")).toBeVisible();
    return { semanticCurrent:await link.getAttribute("aria-current") };
  },
  "recipe/book-navigation-emphasis": async (lab, avoid) => {
    await lab.getByRole("checkbox",{name:"紧凑导航"}).check();
    const current=lab.getByRole("link",{name:"版本历史"});
    const other=lab.getByRole("link",{name:"资料目录"});
    await other.hover();
    const borderBefore=await current.evaluate(el=>getComputedStyle(el).borderBottomColor);
    const borderAfter=await other.evaluate(el=>getComputedStyle(el).borderBottomColor);
    assert.equal(borderBefore===borderAfter,avoid);
    await other.focus();
    await other.press("Enter");
    await expect(lab.locator("output")).toContainText("资料目录");
    return { borderBefore,borderAfter,semanticCurrent:await other.getAttribute("aria-current") };
  },
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1000, height: 860 },
  recordVideo: { dir: outputPath },
});
const page = await context.newPage();
const results = [];
const errors = [];
page.on("pageerror",error=>errors.push(error.message));
try {
  for (const {id} of specs) {
    const row = rows.find(item => item.id === id);
    const unit = JSON.parse(fs.readFileSync(row.manifestPath));
    for (const variant of ["recommended", "avoid", "comparison"]) {
      try {
        await page.goto(new URL(unit[variant+"Examples"][0].path,base).href);
        const stage = page.locator(".stage-content .fn-lab");
        const sides = variant === "comparison" ? ["recommended","avoid"] : [variant];
        const details=[];
        for (const [index,side] of sides.entries()) {
          details.push(await scenarios[id](stage.nth(index),side==="avoid"));
        }
        if (variant==="comparison") await page.screenshot({path:outputPath + "/" + id.replace("/","--") + ".png"});
        results.push({id,variant,status:"PASS",details});
      } catch (error) {
        results.push({id,variant,status:"FAIL",error:error.stack});
      }
    }
  }
} finally {
  fs.writeFileSync(outputPath+"/results.json",JSON.stringify({base,browser:browser.version(),results,errors},null,2)+"\n");
  const video = page.video();
  await context.close();
  await video.saveAs(outputPath+"/interaction.webm");
  await video.delete();
  await browser.close();
  if (results.some(row=>row.status==="FAIL") || errors.length) process.exitCode=1;
}
