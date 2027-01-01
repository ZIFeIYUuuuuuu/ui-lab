import { session, sleep, hosts } from "./session.mjs";
import { pick, measureLayout, guest, point } from "./native.mjs";
import { snapshot } from "./receipts.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
const tag = process.argv[2] || "round2";
assert.match(tag, /^[\w-]+$/);
const dir = path.resolve("reports/shell-2026-12-27", tag, "interaction");
fs.mkdirSync(dir, { recursive: true });
const original = hosts.map(snapshot);
const s = await session("shell-study");
const { page, button, waitFor, state, resize } = s;
const results = {
  errors: s.errors,
  failedAssets: [],
  views: [],
  performance: {},
  original,
};
page.on("requestfailed", (req) => {
  if (req.resourceType() !== "document")
    results.failedAssets.push(req.resourceType());
});
const see = async (name) => {
  const live = await state();
  const view =
    (await page.locator(".native-slot").isVisible()) && live.server === "ready"
      ? await measureLayout(s)
      : null;
  const layout = await page.evaluate(() => {
    const q = (sel) =>
      [...document.querySelectorAll(sel)].filter(
        (el) => el.checkVisibility() && el.getBoundingClientRect().width > 0,
      );
    const clips = q(
      ".toolbar,.sidebar,.inspector,.draw-footer,.panel-tabs,.deck,.explorer,.scroll-pane,.coach,.track,.rail,.project-body,.statusbar,.location,.pick-start",
    )
      .filter((el) => el.scrollWidth > el.clientWidth + 2)
      .map((el) => [el.className, el.scrollWidth - el.clientWidth]);
    const unlabeled = q("button")
      .filter(
        (el) =>
          !(el.getAttribute("aria-label") || el.textContent.trim() || el.title),
      )
      .map((el) => el.className);
    return {
      width: innerWidth,
      height: innerHeight,
      clips,
      unlabeled,
      buttons: q("button").length,
      over: document.documentElement.scrollWidth - innerWidth,
    };
  });
  results.views.push({ name, layout, view });
  await s.capture(path.join(dir, name + ".png"));
  console.log(name, JSON.stringify(layout.clips));
  assert.equal(layout.over, 0);
  assert.deepEqual(layout.clips, []);
  assert.deepEqual(layout.unlabeled, []);
};
const press = async (name) => button(name).click();
const pressed = async (name) =>
  page.waitForFunction(
    (label) =>
      [...document.querySelectorAll("button[aria-pressed=true]")].some(
        (b) => b.getAttribute("aria-label") === label,
      ),
    name,
  );
const rail = async (group) =>
  page.getByRole("group", { name: group, exact: true }).evaluate((root) => {
    const selected = root.querySelector("[aria-pressed=true]");
    const indicator = getComputedStyle(root, "::before");
    return {
      label: selected.getAttribute("aria-label"),
      offset: Math.round(
        new DOMMatrix(indicator.transform).m41 +
          parseFloat(indicator.left) -
          selected.getBoundingClientRect().x +
          root.getBoundingClientRect().x,
      ),
      transition: indicator.transitionDuration,
      focused: document.activeElement === selected,
      outline: getComputedStyle(selected).outlineStyle,
    };
  });
try {
  await resize(1280, 800);
  await page.locator(".explorer").waitFor();
  await press("列表视图");
  await see("home-list");
  await press("网格视图");
  await page.getByLabel("筛选项目").fill("∅");
  await see("home-search");
  await page.getByLabel("筛选项目").fill("");
  await page
    .locator(".local-projects button")
    .filter({ hasText: "Fieldnotes" })
    .click();
  await waitFor((v) => v.server === "ready", 70000);
  await sleep(800);
  await press("拾取网页部件");
  await waitFor((v) => v.picking);
  await button("取消拾取").waitFor();
  await (await guest(s)).keyboard.press("Escape");
  await waitFor((v) => !v.picking);
  await page.keyboard.press("Alt+a");
  await waitFor((v) => v.picking);
  await button("取消拾取").waitFor();
  await (await guest(s)).keyboard.press("Escape");
  await waitFor((v) => !v.picking);
  await page.locator(".more-history").click();
  assert.ok((await page.locator(".history-entry").count()) > 3);
  await page.locator(".more-history").click();
  assert.equal(await page.locator(".history-entry").count(), 3);
  await pick(s, ".filter-tabs button:nth-child(2)", 0.33, 0.46);
  await page.locator(".selection .text-action").first().click();
  await waitFor((v) => v.target?.selector === "div.filter-tabs");
  await see("target");
  const host = await guest(s);
  await host.mouse.move(270, 240);
  await host.mouse.wheel(0, 1150);
  await sleep(520);
  const pos = () =>
    host
      .locator(".filter-tabs")
      .evaluate((el) => el.getBoundingClientRect().top);
  results.locator = { before: await pos() };
  assert.ok(results.locator.before < 0);
  await press("定位当前部件");
  await sleep(180);
  results.locator.after = await pos();
  assert.ok(results.locator.after >= 0);
  await see("locate");
  await press("按实际大小预览");
  await waitFor((v) => !v.viewport);
  await sleep(400);
  await see("native-scale");
  await press("恢复固定视口");
  await waitFor((v) => v.viewport === 1440);
  await sleep(320);
  async function sweep(from, to, reverse = false) {
    const mid = async (name) => {
      const rect = await button(name).boundingBox();
      assert.ok(rect);
      return [rect.x + rect.width / 2, rect.y + rect.height / 2];
    };
    const [x, y] = await mid(from);
    const [tx, ty] = await mid(to);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(tx, ty, { steps: 6 });
    if (reverse) await page.mouse.move(x, y, { steps: 5 });
    await page.mouse.up();
    await pressed(reverse ? from : to);
  }
  await sweep("源码抽卡", "快速预览", true);
  await sweep("源码抽卡", "样式微调");
  await sweep("样式微调", "源码抽卡");
  await sweep("1 版", "3 版");
  await sweep("3 版", "1 版");
  results.sweeps = true;
  await button("源码抽卡").focus();
  await page.keyboard.press("ArrowRight");
  await pressed("样式微调");
  await page.keyboard.press("ArrowRight");
  await pressed("快速预览");
  await page.keyboard.press("Home");
  await pressed("源码抽卡");
  await sleep(220);
  results.mode = await rail("设计方式");
  assert.equal(results.mode.offset, 0);
  assert.equal(results.mode.focused, true);
  const start = performance.now();
  await button("抽卡").focus();
  await page.keyboard.press("ArrowRight");
  await page.getByLabel("搜索组件").waitFor();
  results.performance.openLibraryMs = Math.round(performance.now() - start);
  await page.keyboard.press("End");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowRight");
  await pressed("组件");
  await sleep(250);
  results.tab = await rail("工作面板切换");
  assert.ok(Math.abs(results.tab.offset) < 2);
  assert.equal(results.tab.focused, true);
  await see("focus");
  const licenses = await page
    .locator(".component-row .license")
    .evaluateAll((rows) =>
      rows.map((node) => [
        node.scrollWidth - node.clientWidth,
        node.scrollHeight - node.clientHeight,
      ]),
    );
  assert.ok(licenses.length && licenses.every(([w, h]) => w <= 1 && h <= 1));
  results.licenseWidthsChecked = licenses.length;
  await page.locator(".results").evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await page.locator(".component-row").nth(25).waitFor({ state: "attached" });
  await sleep(350);
  await see("catalog-scroll");
  await page.getByLabel("搜索组件").fill("no-matching-component");
  await see("empty-search");
  await page.getByLabel("搜索组件").fill("tabs/rb-rubber-segment");
  const demo = page.locator('[data-demo="tabs/rb-rubber-segment"]');
  await demo.click();
  await waitFor((v) => v.demo === "tabs/rb-rubber-segment", 60000);
  const demoPage = await guest(s);
  await demoPage.locator("button[aria-checked=true]").waitFor();
  const first = await demoPage
    .locator("button[aria-checked=true]")
    .textContent();
  const hit = await point(s, "button[aria-checked=false]");
  await demoPage.mouse.click(hit.x, hit.y);
  await sleep(500);
  const last = await demoPage
    .locator("button[aria-checked=true]")
    .textContent();
  assert.notEqual(last, first);
  results.demo = [first, last];
  await see("demo");
  await press("演示中 · 返回项目");
  await waitFor((v) => !v.demo);
  await press("抽卡");
  await press("普通动态");
  await waitFor((v) => v.motion === "reduce");
  await button("源码抽卡").focus();
  await page.keyboard.press("End");
  await pressed("快速预览");
  results.reduced = await rail("设计方式");
  assert.equal(results.reduced.transition, "0s");
  assert.ok(Math.abs(results.reduced.offset) < 2);
  await press("源码抽卡");
  await pressed("源码抽卡");
  await page.locator(".parameters summary").click();
  const slider = page.getByRole("slider", { name: "圆角", exact: true });
  await slider.fill("21");
  await waitFor((v) => v.adjustments.radius === 21);
  await sleep(350);
  assert.equal(
    await (
      await guest(s)
    )
      .locator(".filter-tabs")
      .evaluate((n) => getComputedStyle(n).borderTopLeftRadius),
    "21px",
  );
  await see("tuning");
  const footer = page.locator(".edit-footer");
  const reset = button("重置参数");
  const save = button("保存为候选");
  const box = await save.boundingBox();
  assert.ok(box && box.y + box.height < 800);
  await page.getByLabel("缓动").selectOption("spring");
  await page.getByLabel("刚度").fill("310");
  await page.getByLabel("阻尼").fill("18");
  await waitFor((v) => v.adjustments.damping === 18);
  await page.locator(".parameters .curve").scrollIntoViewIfNeeded();
  const curve = page.locator(".parameters .curve polyline");
  const samples = await curve.getAttribute("points");
  assert.equal(samples.split(" ").length, 81);
  await page.getByLabel("质量").fill("1.3");
  await waitFor((v) => v.adjustments.mass === 1.3);
  assert.notEqual(await curve.getAttribute("points"), samples);
  await see("spring");
  await page.locator(".parameters summary").click();
  assert.ok((await save.isVisible()) && (await reset.isVisible()));
  await reset.focus();
  await page.keyboard.press("Enter");
  await footer.waitFor({ state: "hidden" });
  await waitFor((v) => !Object.keys(v.adjustments).length);
  await press("快速预览");
  await pressed("快速预览");
  await press("1 版");
  await press("预览 1 版");
  const chosen = await waitFor((v) => v.current !== "original");
  await press("并排比较");
  await waitFor((v) => v.compare);
  await press("专注对比");
  await page.locator(".sidebar").waitFor({ state: "hidden" });
  await see("focused-compare");
  const paired = await state();
  assert.equal(paired.current, chosen.current);
  assert.equal(paired.compareId, "original");
  await press("恢复布局");
  await page.locator(".sidebar").waitFor();
  assert.equal((await state()).current, chosen.current);
  await see("restored-compare");
  await press("退出并排");
  await waitFor((v) => !v.compare);
  await page.locator(".sidebar").waitFor();
  await page.locator(".project-home").click();
  await page.locator(".explorer").waitFor();
  await sleep(350);
  assert.equal((await s.geometry()).views.length, 0);
  await page.keyboard.press("Escape");
  await page.locator(".native-slot").waitFor();
  await see("return");
  assert.equal((await state()).target.selector, "div.filter-tabs");
  assert.deepEqual(s.errors, []);
  assert.deepEqual(results.failedAssets, []);
  results.passed = true;
} catch (error) {
  console.log("error", (await state()).notice);
  await s.capture(dir + "/failure.png");
  throw error;
} finally {
  await s.close();
  results.final = hosts.map(snapshot);
  fs.writeFileSync(dir + "/report.json", JSON.stringify(results, null, 2));
  assert.deepEqual(original, results.final);
}
