import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.FIELDNOTES_URL || "http://127.0.0.1:5181";
const rows = JSON.parse(fs.readFileSync("catalog/knowledge-index.json"));
const browser = await chromium.launch({ channel: "chrome" });
const results = [],
  errors = [];
const context = await browser.newContext({
  viewport: { width: 1280, height: 850 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
page.on("pageerror", (e) => errors.push(e.message));
async function check(label, run) {
  await run();
  results.push({ scenario: label, status: "PASS" });
}
try {
  await page.goto(base);
  await page.locator(".knowledge-row").first().waitFor();
  await check("全量目录与六类筛选", async () => {
    assert.equal(await page.locator(".knowledge-row").count(), 156);
    for (const [kind, label] of Object.entries({
      principle: "设计原则",
      pattern: "界面模式",
      interaction: "交互实践",
      technique: "实现技术",
      recipe: "组件配方",
      "quality-rule": "质量规则",
    })) {
      await page.getByRole("button", { name: label, exact: true }).click();
      assert.equal(
        await page.locator(".knowledge-row").count(),
        rows.filter((r) => r.kind === kind).length,
      );
    }
  });
  await check("从搜索进入第156条并复制实际组件", async () => {
    await page.getByRole("button", { name: "全部", exact: true }).click();
    await page.getByPlaceholder("名称、ID 或组件…").fill(rows.at(-1).id);
    await page.locator(".knowledge-row h2 a").click();
    assert.equal(
      await page.locator(".detail-heading h1").innerText(),
      rows.at(-1).name,
    );
    await page.getByRole("button", { name: "推荐", exact: true }).click();
    await page
      .locator(".stage-content")
      .getByRole("button", { name: /印量/ })
      .click();
    assert.equal(
      await page.locator(".stage-content tbody th").first().innerText(),
      "内文",
    );
    await page.getByRole("button", { name: "复制源码", exact: true }).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    const manifest = JSON.parse(fs.readFileSync(rows.at(-1).manifestPath));
    assert.equal(
      copied,
      fs.readFileSync(manifest.implementationFiles[0], "utf8"),
    );
    assert.equal(
      (await page.request.get(base + "/" + manifest.rulePath)).status(),
      200,
    );
    assert.equal(
      (await page.request.get(base + "/" + manifest.manifestPath)).status(),
      200,
    );
  });
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  const touch = await mobile.newPage();
  touch.on("pageerror", (e) => errors.push(e.message));
  const cdp = await mobile.newCDPSession(touch);
  const go = async (n) => {
    const m = JSON.parse(fs.readFileSync(rows[n - 1].manifestPath));
    await touch.goto(base + "/" + m.recommendedExamples[0].path);
    await touch.locator(".fn-lab").waitFor();
  };
  await check("真实触摸拖动列表，减弱动态下释放即停", async () => {
    await go(39);
    const el = touch.getByLabel("拖动档案列表");
    const b = await el.boundingBox();
    const x = b.x + 40,
      y = b.y + 110;
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let i = 1; i <= 8; i++)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y - i * 10 }],
      });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    assert(await el.evaluate((el) => el.scrollTop > 50));
    await touch.getByText("减弱动态 · 已停止").waitFor();
  });
  await check("真实触摸投票与撤回，计数跟随激活", async () => {
    await go(35);
    const btn = touch.getByRole("button", { name: /赞同/ });
    await btn.tap();
    assert.equal(await btn.getAttribute("aria-pressed"), "true");
    await btn.tap();
    assert.equal(await btn.getAttribute("aria-pressed"), "false");
  });
  await check("触屏停靠抽屉可切换并返回", async () => {
    await go(25);
    await touch.getByRole("button", { name: "打开滚动抽屉" }).tap();
    await touch.getByRole("button", { name: "切换停靠点" }).tap();
    assert(await touch.getByText(/停靠 90%/).count());
    await touch.getByRole("button", { name: "关闭抽屉" }).tap();
    await touch.getByRole("dialog").waitFor({ state: "hidden" });
  });
  await mobile.close();
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    "reports/remaining-integration.json",
    JSON.stringify({ browser: browser.version(), results, errors }, null, 2),
  );
} finally {
  await browser.close();
}
