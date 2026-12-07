import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium, expect } from "@playwright/test";

const [site, label, ...only] = process.argv.slice(2);
assert(site && label);
const root = "reports/quality-evolution/evidence/independent/" + label;
const all = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const queue = only.length ? all.filter((entry) => only.includes(entry.id)) : all.slice(0, 20);
const aliases = {
  "map-wxad-spross-4":"adaptive-popover",
  "map-emil-you-dont-need-animations-3":"frequent-actions",
  "map-emil-7-practical-animation-tips-7":"executable-design-judgment",
  "map-emil-building-a-drawer-component-4":"direct-drawer-transform",
  "book-drawer-layering":"floating-drawer",
};
const browser = await chromium.launch({ channel: "chrome" });
const results = [];
const viewport = { width: 1440, height: 1000 };
const read = (node, key) => node.evaluate((element, property) => getComputedStyle(element)[property], key);
async function operate(page, scope, id, avoid) {
  const b = (name) => scope.getByRole("button", { name, exact: true });
  const click = (name) => b(name).click();
  const dialog = page.getByRole("dialog");
  const esc = () => page.keyboard.press("Escape");
  const pressEnd = (name) => scope.getByRole("slider", { name }).press("End");
  const p2 = (className) => scope.locator(".p2-" + className);
  switch (id) {
    case "action-hierarchy": {
      await click("保存草稿");
      await expect(scope.getByRole("status")).toContainText("已保存");
      await click("发布文档");
      const fill = await dialog.getByRole("button").evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor));
      assert.equal(fill[0] === fill[1], avoid);
      await dialog.getByRole("button", { name: "继续编辑" }).click();
      await click("发布文档");
      await dialog.getByRole("button", { name: "确认发布" }).click();
      await expect(scope.getByRole("status")).toContainText("文档已发布");
      return { fill, result: await scope.getByRole("status").innerText() };
    }
    case "functional-motion": {
      await scope.getByRole("textbox").fill("Independent review");
      await click("下一步");
      await expect(scope.getByText("Independent review", { exact: true })).toBeVisible();
      await click("上一步");
      await expect(scope.getByRole("textbox")).toHaveValue("Independent review");
      return { draftPreserved: true };
    }
    case "frequent-actions": {
      const timings = [];
      for (let index = 0; index < 3; index += 1) {
        await click("打开快捷搜索");
        await dialog.getByRole("textbox").fill("设计");
        await expect(dialog.getByText("设计回顾", { exact: true })).toBeVisible();
        timings.push(await read(dialog, "animationDuration"));
        await esc();
        await expect(b("打开快捷搜索")).toBeFocused();
      }
      assert.equal(timings[2], avoid ? "0.9s" : "0s");
      return { timings };
    }
    case "calibrate-design-language": {
      const slider = scope.getByRole("slider", { name: "圆角" });
      await slider.press("End");
      const card = scope.locator(".token-card"), input = scope.locator(".token-product input").first();
      const radii = [await read(card, "borderRadius"), await read(input, "borderRadius")];
      assert.equal(radii[0] === radii[1], !avoid);
      await click("保存设置");
      await expect(scope.getByRole("status")).toContainText("已保存");
      return { radii };
    }
    case "floating-drawer": {
      await click("打开项目设置");
      await dialog.getByRole("textbox", { name: "项目名称" }).fill("独立复核项目");
      await dialog.getByRole("button", { name: "保存项目", exact: true }).click();
      await expect(dialog.getByRole("status")).toContainText("已保存");
      const bound = await dialog.boundingBox();
      await esc();
      await expect(dialog).toHaveCount(0);
      return { rightGap: viewport.width - bound.x - bound.width, saved: true };
    }
    case "stacked-toast": {
      for (let index = 0; index < 3; index += 1) await click("添加通知");
      const toasts = page.locator(avoid ? ".bad-toast" : "[data-sonner-toast]");
      await expect(toasts).toHaveCount(3);
      const state = await toasts.evaluateAll((nodes) => nodes.map((node) => [node.getBoundingClientRect().bottom, getComputedStyle(node).zIndex]));
      await click("清除通知");
      await expect(toasts).toHaveCount(0);
      return { state };
    }
    case "hover-fill": {
      const group = scope.locator(".hover-group").first();
      const controls = group.getByRole("button");
      await controls.first().click();
      await controls.nth(1).hover();
      await expect(controls.first()).toHaveAttribute("aria-pressed", "true");
      const highlights = await group.locator(".shared-fill").count();
      assert.equal(highlights, avoid ? 0 : 1);
      return { highlights, persistedSelection: true };
    }
    case "drawer-dismiss": {
      await click("打开滚动抽屉");
      const content = page.locator(".scroll-content");
      await content.hover();
      await page.mouse.wheel(0, 400);
      await expect.poll(() => content.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
      const scrolled = await content.evaluate((node) => node.scrollTop);
      await page.mouse.wheel(0, -900);
      if (avoid) await expect(dialog).toHaveCount(0);
      else {
        await expect.poll(() => content.evaluate((node) => node.scrollTop)).toBe(0);
        await expect(dialog).toBeVisible();
      }
      const autoClosed = (await dialog.count()) === 0;
      assert.equal(autoClosed, avoid);
      if (!autoClosed) await esc();
      return { scrolled, autoClosed };
    }
    case "dialog-click-origin": {
      const origins = [];
      for (const name of ["左侧入口", "右侧入口"]) {
        await click(name);
        origins.push(await read(dialog, "transformOrigin"));
        await esc();
        await expect(b(name)).toBeFocused();
      }
      assert.equal(origins[0] === origins[1], avoid);
      return { origins };
    }
    case "css-hover-fill": {
      const button = b("查看项目");
      await page.mouse.move(30, 30);
      const before = (await button.boundingBox()).width;
      await button.hover();
      await page.waitForTimeout(450);
      const after = (await button.boundingBox()).width;
      assert.equal(after > before, avoid);
      await button.click();
      await expect(scope.getByRole("status")).toContainText("已激活");
      return { before, after };
    }
    case "dialog-primitive-focus": {
      const trigger = b("打开权限弹窗");
      await trigger.click();
      const startsInside = await page.evaluate(() => !!document.activeElement.closest("[role=dialog]"));
      assert.equal(startsInside, !avoid);
      await esc();
      assert.equal(await dialog.isVisible(), avoid);
      if (avoid) await dialog.getByRole("button", { name: "取消", exact: true }).click();
      return { startsInside, returnFocus: await trigger.evaluate((node) => node === document.activeElement) };
    }
    case "direct-drawer-transform": {
      await pressEnd("后代条数");
      await click("打开长列表抽屉");
      const handle = page.locator(".p2-direct-handle");
      const panel = page.locator(".p2-direct-panel");
      const box = await handle.boundingBox();
      assert(box);
      await page.mouse.move(box.x + box.width/2, box.y + box.height/2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width/2, box.y + box.height/2 + 104, { steps: 12 });
      const outcome = await panel.evaluate((node) => ({ transform: node.style.transform, ancestor: node.parentElement.style.getPropertyValue("--p2-drag-y") }));
      assert.equal(Boolean(outcome.transform), !avoid);
      await page.mouse.up();
      await page.getByRole("button", { name: "关闭长列表", exact: true }).click();
      return outcome;
    }
    case "css-clip-path": {
      await scope.getByRole("combobox", { name: "进入方向" }).selectOption("right");
      const button = b("查看作品");
      const clip = () => button.evaluate((node) => getComputedStyle(node, "::before").clipPath);
      const initial = await clip();
      await click("切换轮廓预览");
      await expect.poll(clip).not.toBe(initial);
      return { initial, after: await clip() };
    }
    case "adaptive-popover": {
      await click("打开项目名单");
      await expect(dialog).toBeVisible();
      const position = await dialog.boundingBox();
      await click("移动锚点");
      await page.waitForTimeout(420);
      const updated = await dialog.boundingBox();
      if (!avoid) assert(updated && Math.abs(position.x - updated.x) > 10);
      if (await dialog.isVisible()) await esc();
      return { position, updated };
    }
    case "executable-design-judgment": {
      await scope.getByRole("combobox", { name: "使用频率" }).selectOption("high");
      await click("执行当前设计任务");
      await expect(scope.locator("[data-p2-target]")).toHaveAttribute("data-state", "open");
      await click("定位被评审元素");
      await expect(scope.locator("[data-p2-target]")).toBeFocused();
      return { metrics: await p2("metrics").innerText(), locator: await scope.locator("output").innerText() };
    }
    case "map-wxad-2023-5": {
      await scope.getByRole("checkbox", { name: "长内容" }).check();
      await scope.getByRole("slider", { name: "模拟内容宽度" }).press("Home");
      const panel = await p2("rebuild-viewport").boundingBox(), button = await b("保存文档").boundingBox();
      assert.equal(button.x + button.width > panel.x + panel.width + 1, avoid);
      return { viewportRight: panel.x + panel.width, actionRight: button.x + button.width };
    }
    case "map-wxad-adui-6": {
      await click("检查标题");
      await expect(scope.getByRole("status")).toContainText("请填写");
      await scope.getByRole("textbox", { name: "项目标题" }).fill("审核项目");
      await click("检查标题");
      await expect(scope.getByRole("status")).toContainText("标题可用");
      return { valid: true };
    }
    case "map-wxad-bm-3": {
      if (avoid) await click("同时改变多个参数");
      else {
        await scope.getByRole("combobox", { name: "本轮唯一变量" }).selectOption("damping");
        await scope.getByRole("slider", { name: "阻尼", exact: true }).press("ArrowRight");
      }
      const changes = await scope.locator("[data-changed]").textContent();
      assert.equal(changes.split(",").length > 1, avoid);
      return { changes };
    }
    case "map-wxad-carousel-3": {
      const rotor = p2("rotor-surface");
      const drag = async (delayed) => {
        const r = await rotor.boundingBox();
        const x = r.x + r.width/2, y = r.y + r.height/2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        for(let i=1;i<=8;i+=1){
          await page.mouse.move(x + 15*i, y);
          if(delayed) await page.waitForTimeout(45);
        }
        await page.mouse.up();
        await expect(rotor).toHaveAttribute("data-motion", "idle", { timeout: 6500 });
        return JSON.parse(await p2("rotor-record").textContent());
      };
      const slow = await drag(true);
      await click("重置转盘");
      const fast = await drag(false);
      assert(Math.abs(fast.speedDegPerMs) > Math.abs(slow.speedDegPerMs));
      assert.equal(Math.abs(fast.inertiaDistance) === Math.abs(slow.inertiaDistance), avoid);
      return { slow: slow.inertiaDistance, fast: fast.inertiaDistance };
    }
    case "map-wxad-carousel-5": {
      await scope.getByRole("combobox", { name: "操作频率" }).selectOption("frequent");
      for (let index=0;index<3;index+=1) await click("下一项");
      await expect(p2("rotor-surface")).toHaveAttribute("data-motion", "idle", { timeout: 6500 });
      const record = JSON.parse(await p2("rotor-record").textContent());
      assert.equal(record.parameters.rebound, avoid ? 1 : 0);
      return { rebound: record.parameters.rebound };
    }
    default: throw new Error("No independent probe for " + id);
  }
}

async function review(entry) {
  const base = entry.manifestPath.slice(0, -"/manifest.json".length);
  const manifest = await fetch(new URL(entry.manifestPath, site)).then((response) => response.json());
  const article = await fetch(new URL(base + "/rule.md", site)).then((response) => response.text());
  const dir = path.join(root, entry.id.replace("/", "--"));
  fs.mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({ viewport, recordVideo: { dir, size:{width:1024,height:712} } });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const trials = [];
  try {
    for (const variant of ["recommended", "avoid", "comparison"]) {
      const route = manifest[variant + "Examples"][0].path;
      await page.goto(new URL(route, site).href);
      const stage = page.locator(".stage-content");
      const scopes = variant === "comparison" ? stage.locator(".comparison-grid > section") : stage;
      const count = variant === "comparison" ? 2 : 1;
      for (let index=0;index<count;index+=1) {
        try {
          const slug=entry.id.split("/")[1];
          const evidence = await operate(page, scopes.nth(index), aliases[slug] || slug, variant === "avoid" || index === 1);
          const screenshot = path.join(dir, variant + "-" + index + ".png");
          await page.screenshot({ path: screenshot });
          trials.push({ variant, index, status:"PASS", evidence, screenshot });
        } catch (error) {
          trials.push({ variant, index, status:"REPLAY_FAILURE", message: error.message });
        }
      }
    }
  } finally {
    const video = page.video();
    await context.close();
    await video.saveAs(path.join(dir, "interaction.webm"));
    await video.delete();
  }
  const result = { id:entry.id, errors, trials, articleWords: article.length, libraries: manifest.libraries };
  fs.writeFileSync(path.join(dir,"run.json"), JSON.stringify(result,null,2)+"\n");
  console.log(entry.id, trials.map(({status})=>status).join("/"));
  return result;
}
try {
  await Promise.all(Array.from({length:3},async()=>{
    for (let entry;(entry=queue.shift());) results.push(await review(entry));
  }));
} finally {
  fs.writeFileSync(path.join(root,"all.json"),JSON.stringify({site,browser:browser.version(),results},null,2)+"\n");
  await browser.close();
}
