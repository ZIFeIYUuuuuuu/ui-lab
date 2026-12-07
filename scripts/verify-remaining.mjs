import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const base = process.env.FIELDNOTES_URL || "http://127.0.0.1:5181";
const index = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const browser = await chromium.launch({ channel: "chrome" });
const resultsDir = process.env.FIELDNOTES_EVIDENCE_DIR || "reports/remaining-evidence";
const bucket = (n, ...ids) => ids.includes(n);
async function exercise(page, n, avoid, stage = page.locator(".fn-lab")) {
  const first = (selector) => stage.locator(selector).first();
  const btn = (name) =>
    stage.getByRole("button", { name, exact: false }).first();
  const click = async (name) => btn(name).click();
  const text = async (selector, expected) =>
    expect(first(selector)).toContainText(expected);
  const range = async (i = 0) => {
    const el = stage.locator("input[type=range]").nth(i);
    await el.focus();
    await el.press("End");
    return Number(await el.inputValue());
  };
  const checked = async (i = 0) =>
    stage.locator("input[type=checkbox]").nth(i).click();
  const style = (selector, property) =>
    first(selector).evaluate((el, k) => getComputedStyle(el)[k], property);
  if (n === 46) {
    await checked();
    await text("output", "静态回退");
    assert.equal(await style("div[aria-hidden]", "filter"), "none");
  } else if (n === 49) {
    await click("旋转 30°");
    await text("output", avoid ? "12 个运动面" : "3 个运动面");
    assert.equal(await stage.locator("svg g[style]").count(), avoid ? 12 : 3);
  } else if (n === 61) {
    await click("左侧入口");
    const left = await style(".fn-paper", "transformOrigin");
    await click("右侧入口");
    assert.equal(left === (await style(".fn-paper", "transformOrigin")), avoid);
    await page.keyboard.press("Escape");
    assert.equal(await stage.locator(".fn-paper").count(), 0);
  } else if (n === 62) {
    await first("select").selectOption("在场位移");
    await click("往返");
    await text("output", avoid ? "ease-in ·" : "ease-in-out ·");
  } else if (n === 75) {
    await click("下一档");
    await text("output", avoid ? "29 个可选值" : "5 个可选值");
    assert.equal(await style("button", "paddingTop"), avoid ? "9px" : "12px");
  } else if (n === 101) {
    await range();
    await text("output", avoid ? "S 40%" : "S 78%");
  } else if (n === 31) {
    await btn("纸张").focus();
    await page.keyboard.press("Enter");
    const shell = await stage.locator(".fn-paper").elementHandle();
    await click("装订");
    assert.equal(await shell.evaluate((el) => el.isConnected), !avoid);
    await click("线装");
    await text("output", "线装");
  } else if (n === 34) {
    await checked();
    await click("反向切换");
    await page.waitForTimeout(110);
    await click("反向切换");
    await page
      .getByText(/ms \/ /)
      .last()
      .waitFor();
    await text("output", "输入");
  } else if (n === 37) {
    await click("丝印");
    await click("确认投票");
    await text("output", "已投给 丝印");
  } else if (n === 39) {
    await first("select").selectOption("15");
    const b = await first("[tabindex]").boundingBox();
    await page.mouse.move(b.x + 45, b.y + 118);
    await page.mouse.down();
    await page.mouse.move(b.x + 45, b.y + 20, { steps: 6 });
    await page.mouse.up();
    await page.getByText(/惯性位移/).waitFor({ timeout: 12000 });
    assert(await first("[tabindex]").evaluate((el) => el.scrollTop > 50));
  } else if (n === 67) {
    await btn("保存").hover();
    assert.equal(await stage.locator("i").count(), avoid ? 0 : 1);
    await click("发布文档");
    await text("output", "已发布");
  } else if (n === 70) {
    await click("归档六月刊");
    await page.getByRole("dialog").waitFor();
    await click("确认归档");
    const row = stage
      .locator("p")
      .filter({ hasText: avoid ? "五月刊" : "六月刊" });
    assert(await row.getByRole("button").isDisabled());
  } else if (n === 73) {
    await stage.getByLabel("校样名称").fill("增刊");
    await click("安排校对");
    await click("安排校对");
    assert.equal(await stage.locator("li").count(), avoid ? 2 : 1);
  } else if (n === 97) {
    await range();
    assert.equal((await style("p", "letterSpacing")) === "normal", !avoid);
  } else if (n === 102) {
    const before = await style("i", "backgroundColor");
    await checked();
    assert.notEqual(before, await style("i", "backgroundColor"));
  } else if (n === 120) {
    if (avoid) {
      await checked();
      assert.notEqual(
        await stage
          .locator(".fn-paper")
          .last()
          .evaluate((el) => getComputedStyle(el).backgroundColor),
        "rgb(255, 255, 255)",
      );
    } else {
      await range();
      assert.equal(
        await stage
          .locator(".fn-paper")
          .last()
          .evaluate((el) => getComputedStyle(el).lineHeight),
        "30px",
      );
    }
  } else if (bucket(n, 142, 154)) {
    await first("select").selectOption("read");
    await text("[role=status]", avoid ? "暂无内容" : "只读");
    assert.equal(await stage.locator("input[type=file]").count(), 0);
    await first("select").selectOption("edit");
    await first("input[type=file]").setInputFiles("README.md");
    await text("[role=status]", avoid ? "暂无内容" : "无法导入");
    await stage.getByLabel("校样名称").fill("书封");
    await click("创建校样");
    await page.getByRole("textbox", { name: "筛选", exact: true }).fill("图录");
    await text("[role=status]", avoid ? "暂无内容" : "没有符合筛选");
    if (!avoid) {
      await click("清除筛选");
      await text("li", "书封");
    }
  } else if (n === 147) {
    await checked();
    await click("打开校样");
    const modal = page.getByRole("dialog");
    assert.equal(
      await modal.evaluate((el) => getComputedStyle(el).boxShadow === "none"),
      avoid,
    );
    await page.keyboard.press("Escape");
    assert(
      await btn("打开校样").evaluate((el) => el === document.activeElement),
    );
  } else if (n === 21) {
    await first("input").fill("WW ii 校样");
    assert.equal(await first("svg").getAttribute("aria-label"), "WW ii 校样");
    assert.equal(await stage.locator("textPath").count(), avoid ? 0 : 1);
  } else if (n === 22) {
    await click("下一页");
    await text("output", "2");
    assert(
      await first('[style*="conic-gradient"]').evaluate(
        (el) => el.getAnimations().length > 0,
      ),
    );
  } else if (n === 23) {
    await first("input").fill("蓝色书封");
    await checked();
    await stage.locator("input").last().fill("标题换行");
    await click("留存交付");
    await text("output", avoid ? "标题换行" : "蓝色书封 · 窄画布");
  } else if (n === 24) {
    await click("切换月份");
    assert.equal(
      await stage
        .locator(".fn-paper")
        .first()
        .locator("div")
        .first()
        .innerText(),
      "13",
    );
    assert.equal(
      await style(".fn-paper", "animationName"),
      avoid ? "none" : "fn-enter",
    );
  } else if (bucket(n, 25, 60)) {
    await click("打开滚动抽屉");
    await page.getByRole("button", { name: "切换停靠点" }).click();
    assert(await stage.getByText(/停靠 90%/).count());
  } else if (bucket(n, 26, 41)) {
    await stage.locator("input").fill("检查纸张");
    await click("反转顺序");
    await text("output", avoid ? "书封" : "海报");
  } else if (n === 27) {
    await click("书脊");
    await first("select").selectOption("#a34e32");
    assert.equal(
      await btn("封面").evaluate(
        (el) => getComputedStyle(el).borderBottomColor,
      ),
      avoid ? "rgb(163, 78, 50)" : "rgb(149, 163, 152)",
    );
  } else if (bucket(n, 28, 91)) {
    await first("select").selectOption("monospace");
    assert.equal(
      await style("p", "fontFamily"),
      avoid ? "fantasy" : "monospace",
    );
  } else if (n === 29) {
    await range();
    assert.equal(await stage.locator("b").count(), avoid ? 0 : 1);
  } else if (n === 30) {
    await click("添加");
    assert.equal(await first("button").getAttribute("aria-expanded"), "true");
    await click("移除");
    assert.equal(await first("button").getAttribute("aria-expanded"), "false");
  } else if (bucket(n, 43, 56)) {
    await btn("原寸").hover();
    await page.getByRole("tooltip").waitFor();
    await btn("放大").hover();
    await page.getByText("放大图像细节").waitFor();
    await btn("放大").focus();
    await page.keyboard.press("Escape");
    await page.getByRole("tooltip").waitFor({ state: "hidden" });
  } else if (bucket(n, 32, 35, 57)) {
    const b = await first("button").boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(0, 0);
    await page.mouse.up();
    assert.equal(
      await first("button").getAttribute("aria-pressed"),
      String(avoid),
    );
    await first("button").press("Space");
    assert.equal(
      await first("button").getAttribute("aria-pressed"),
      String(!avoid),
    );
  } else if (n === 33) {
    await first("input").fill("81");
    const before = await first("svg").innerHTML();
    await click("重新排印");
    assert.equal(before === (await first("svg").innerHTML()), !avoid);
  } else if (bucket(n, 36, 64)) {
    await checked();
    await click("反向切换");
    await text("output", "右侧");
    await click("反向切换");
    await text("output", "左侧");
  } else if (bucket(n, 38, 42)) {
    await btn("查看版本").hover();
    assert.equal((await stage.locator(".shared-fill").count()) > 0, !avoid);
  } else if (n === 65) {
    await click("记录一秒");
    await first("[tabindex]").hover();
    await page.mouse.wheel(0, 250);
    await stage.getByText(/帧 · 最长/).waitFor();
    assert(await first("[tabindex]").evaluate((el) => el.scrollTop > 0));
  } else if (n === 40) {
    await range();
    await click("检查对话框");
    await page.getByText("确认排印？", { exact: false }).last().waitFor();
    assert.equal(await stage.locator("dialog[open]").count(), avoid ? 0 : 1);
  } else if (n === 44) {
    await click("印刷参数");
    await stage.getByText(/铜版纸/).waitFor();
    assert.equal(await first("button").getAttribute("aria-expanded"), "true");
  } else if (n === 45) {
    await click("移动锚点");
    await click("打开项目名单");
    await page.getByText("选择项目", { exact: true }).waitFor();
  } else if (bucket(n, 47, 63)) {
    const surface = first("[tabindex]");
    await surface.focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(await style("b", "left"), "35px");
  } else if (bucket(n, 48, 50)) {
    await first("button").click();
    assert.equal(await first("button").getAttribute("aria-expanded"), "true");
    assert(await first("img").evaluate((el) => el.naturalWidth > 0));
    await first("button").click();
    assert.equal(await first("button").getAttribute("aria-expanded"), "false");
  } else if (n === 51) {
    await click("打开快捷搜索");
    await page.keyboard.press("Escape");
    await click("打开快捷搜索");
    assert(await stage.getByText(/打开次数 2/).count());
  } else if (bucket(n, 52, 54, 66)) {
    await click("切换详情");
    await click("切换方案");
    await first("textarea").fill("切换后面板仍可操作");
    await click("留存观察");
    await text("output", avoid ? "切换后面板" : "方案 B · 展开");
  } else if (n === 53) {
    for (let i = 0; i < 3; i++) await click("添加通知");
    await click("展开通知");
    assert.equal(await stage.locator("[data-note]").count(), 3);
    await page.waitForTimeout(230);
    const tops = await stage
      .locator("[data-note]")
      .evaluateAll((nodes) =>
        nodes.map((el) => el.getBoundingClientRect().top),
      );
    assert.equal(new Set(tops).size, avoid ? 1 : 3);
  } else if (n === 55) {
    await range();
    const img = stage.locator("img").last();
    assert.equal(
      await img.evaluate((el) => getComputedStyle(el).clipPath === "none"),
      avoid,
    );
  } else if (n === 58) {
    const select = first("select");
    await select.selectOption({ index: 1 });
    assert.equal(await select.evaluate((el) => el.selectedIndex), 1);
  } else if (n === 59) {
    await click("打开长列表抽屉");
    const handle = page.getByLabel("拖动长列表把手"),
      b = await handle.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + 60, { steps: 8 });
    await page.mouse.up();
    assert(await page.getByRole("dialog").count());
  } else if (bucket(n, 68, 146)) {
    await range();
    await click("归档校样");
    await btn("撤销归档").waitFor();
  } else if (n === 69) {
    await click("筛选档案");
    await checked();
    await click("取消");
    await text("output", "书封");
    assert.equal((await first("output").innerText()).includes("内页"), !avoid);
    await click("筛选档案");
    await stage.locator("input").check();
    await click("应用");
    assert.equal(await first("output").innerText(), "书封");
  } else if (bucket(n, 71, 117, 131)) {
    if (avoid) {
      await first("input").fill("封面");
      assert.equal(
        await stage.getByRole("button", { name: "创建校样" }).count(),
        0,
      );
    } else {
      await stage.getByLabel("校样名称").fill("春季书封");
      await click("创建校样");
      await text("li", "春季书封");
      await page
        .getByRole("textbox", { name: "筛选", exact: true })
        .fill("秋季");
      await click("清除筛选");
      await text("li", "春季书封");
    }
  } else if (bucket(n, 72, 74)) {
    await first("select").selectOption("出版");
    await click("留存校样");
    await btn("已保存").waitFor();
  } else if (bucket(n, 76, 77, 79, 83, 121, 133, 145)) {
    await click("移除校样");
    await click("确认移除");
    await text("output", "已移除");
  } else if (n === 80) {
    await click("比较两份");
    assert.equal(await stage.locator("tbody tr").count(), 2);
    await text("td", avoid ? "印件：封面" : "封面");
  } else if (n === 81) {
    await range();
    assert.equal(await stage.locator("h3").count(), avoid ? 0 : 1);
  } else if (n === 82) {
    await range();
    assert.equal(await style("span", "fontSize"), "60px");
  } else if (bucket(n, 84, 85, 89, 122, 134, 150)) {
    await checked();
    await stage.getByLabel("印件名称").fill("图册");
    await click("检查字段");
    await stage.getByText("请填写纸张规格").waitFor();
    assert.equal(await style("form", "rowGap"), avoid ? "7px" : "12px");
  } else if (bucket(n, 86, 87, 123, 135)) {
    await first("input[type=range]").focus();
    await page.keyboard.press("Home");
    const overflow = await first('div[style*="overflow"]').evaluate(
      (el) => el.scrollWidth > el.clientWidth,
    );
    assert.equal(overflow, avoid);
  } else if (n === 88) {
    await range(1);
    assert.equal(
      await style("button", "paddingTop"),
      avoid ? "3.75px" : "24px",
    );
  } else if (bucket(n, 90, 92, 93, 94, 95, 124, 136, 151)) {
    await range();
    await first("a").click();
    await stage.getByText("正文与图版分别限宽。").waitFor();
    assert.equal(
      await style("header", "alignItems"),
      avoid ? "center" : "baseline",
    );
  } else if (bucket(n, 96, 144, 156)) {
    await click("印量");
    await text("tbody th", "内文");
    assert.equal(await style("td", "textAlign"), avoid ? "left" : "right");
  } else if (bucket(n, 78, 98, 100, 103, 137)) {
    await range();
    const match = (await first("output").innerText()).match(/[\d.]+/);
    assert.equal(+match[0] >= 4.5, !avoid);
  } else if (bucket(n, 99, 125, 152)) {
    await first("select").selectOption("错误");
    await text("p", "错误");
    assert.equal(
      await style("p", "color"),
      avoid ? "rgb(25, 72, 49)" : "rgb(120, 46, 37)",
    );
  } else if (bucket(n, 104, 138, 143, 155)) {
    await checked();
    await click("已归档");
    assert.equal(
      await stage.locator("[aria-current=page]").count(),
      avoid ? 0 : 1,
    );
  } else if (bucket(n, 105, 106, 107, 126, 127, 139)) {
    const before = await style(".fn-paper", "boxShadow");
    await click("抬起");
    assert.equal(before === (await style(".fn-paper", "boxShadow")), avoid);
  } else if (n === 108) {
    await first("button").click();
    assert.equal((await style("button", "transform")) === "none", avoid);
  } else if (bucket(n, 109, 128)) {
    await first("button").click();
    await stage.getByText("封面 · 内页 · 装订说明").waitFor();
    assert.equal(parseFloat(await style("button", "marginTop")) < 0, !avoid);
  } else if (bucket(n, 110, 111, 113, 129, 141, 153)) {
    await range();
    if (n === 110 && avoid) assert.equal(await stage.locator("img").count(), 0);
    else {
      assert(await first("img").evaluate((el) => el.naturalWidth > 0));
      assert.equal(await style("img", "objectPosition"), "50% 100%");
    }
  } else if (n === 112) {
    await range();
    await btn("查找档案").click();
    await stage.getByLabel("检索").waitFor();
    assert.equal(await first("svg").getAttribute("width"), "80");
  } else if (bucket(n, 114, 115, 116, 118, 130, 132)) {
    await checked(1);
    assert.equal(await stage.locator(":checked").count(), 2);
  } else if (n === 119) {
    await stage.locator("input").nth(1).check();
    await text("output", "线装");
  } else if (bucket(n, 140, 149)) {
    await checked(0);
    await stage.locator("input[inputmode]").fill("zero");
    assert.equal(
      await first("[aria-invalid]").getAttribute("aria-invalid"),
      "true",
    );
    assert.equal(await stage.locator("small").count(), avoid ? 0 : 1);
    await checked(1);
    assert(await stage.locator("input[inputmode]").isDisabled());
  } else if (n === 148) {
    await click("打开项目设置");
    await page.getByRole("dialog").waitFor();
    assert(await page.getByRole("dialog").getByRole("textbox").count());
  } else throw Error("缺少单元操作 " + n);
}
const ids = process.argv.slice(2).map(Number);
const compareOnly = process.env.FIELDNOTES_COMPARISON === "1";
const pending = index
  .slice(20)
  .map((_, i) => i + 21)
  .filter((n) => !ids.length || ids.includes(n));
async function worker() {
  for (let n; (n = pending.shift()); ) {
    const unit = index[n - 1],
      m = JSON.parse(fs.readFileSync(unit.manifestPath));
    const dir = path.join(resultsDir, unit.id.replace("/", "--"));
    fs.mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({
      viewport: compareOnly ? { width: 1280, height: 850 } : { width: 860, height: 690 },
      recordVideo: {
        dir: "/tmp/fieldnotes-recordings",
        size: { width: 640, height: 480 },
      },
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(4500);
    const errors = [],
      results = [];
    p.on("pageerror", (e) => errors.push(e.message));
    for (const variant of compareOnly ? ["comparison-recommended", "comparison-avoid"] : ["recommended", "avoid", "comparison"]) {
      try {
        const routeVariant = compareOnly ? "comparison" : variant;
        await p.goto(base + "/" + m[routeVariant + "Examples"][0].path);
        await p.locator(".fn-lab").first().waitFor();
        if (compareOnly) {
          const avoid = variant === "comparison-avoid";
          const side = p.locator(".comparison-grid > section").nth(avoid ? 1 : 0);
          await exercise(p, n, avoid, side.locator(".fn-lab"));
        } else if (variant === "comparison") {
          assert.equal(await p.locator(".fn-lab").count(), 2);
        } else {
          await exercise(p, n, variant === "avoid");
        }
        assert.deepEqual(errors, []);
        await p.screenshot({ path: dir + "/" + variant + ".png" });
        results.push({
          scenario:
            variant +
            " · " +
            (variant === "comparison"
              ? "两侧真实组件挂载"
              : m.parameters.operation),
          status: "PASS",
        });
      } catch (e) {
        results.push({
          scenario: variant,
          status: "FAIL",
          error: String(e).slice(0, 1000),
        });
        console.log(n, variant, String(e).slice(0, 300));
      }
    }
    if (!compareOnly) try {
      await p.setViewportSize({ width: 390, height: 844 });
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.goto(base + "/" + m.recommendedExamples[0].path);
      const lab = p.locator(".fn-lab");
      await lab.waitFor();
      // Traverse the real page from its first tab stop into the specimen.
      for (
        let i = 0;
        i < 14 &&
        !(await lab.evaluate((el) => el.contains(document.activeElement)));
        i++
      )
        await p.keyboard.press("Tab");
      assert(
        await lab.evaluate((el) => el.contains(document.activeElement)),
        "键盘无法进入案例",
      );
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "窄视口发生页面级溢出",
      );
      if (n === 22) {
        await lab.getByRole("button").press("Enter");
        assert.equal(
          await lab.evaluate(
            (el) => el.getAnimations({ subtree: true }).length,
          ),
          0,
        );
      }
      assert.deepEqual(errors, []);
      await p.screenshot({ path: dir + "/narrow-keyboard.png" });
      results.push({
        scenario: "390px · 减弱动态偏好 · 键盘进入案例及页面宽度",
        status: "PASS",
      });
    } catch (e) {
      results.push({ scenario: "390px", status: "FAIL", error: String(e) });
      console.log(n, "390px", String(e));
    }
    if (results.some((r) => r.status === "FAIL")) process.exitCode = 1;
    const vid = p.video();
    await ctx.close();
    await vid.saveAs(dir + "/interaction.webm");
    await vid.delete();
    const hashes = Object.fromEntries(
      m.implementationFiles.map((f) => [
        f,
        crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex"),
      ]),
    );
    fs.writeFileSync(
      dir + "/results.json",
      JSON.stringify(
        { id: m.id, browser: browser.version(), results, sourceHashes: hashes },
        null,
        2,
      ),
    );
  }
}
try {
  await Promise.all(Array.from({ length: 4 }, worker));
} finally {
  await browser.close();
}
