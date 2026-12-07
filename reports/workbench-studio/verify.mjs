import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url)),
  url = process.env.STUDIO_URL || "http://127.0.0.1:5783";
const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  recordVideo: { dir, size: { width: 1440, height: 960 } },
});
const page = await ctx.newPage();
page.setDefaultTimeout(12000);
const results = [];
async function step(name, fn) {
  try {
    results.push({ name, detail: await fn(), pass: true });
  } catch (e) {
    results.push({ name, pass: false, error: e.message });
    throw e;
  } finally {
    await fs.writeFile(dir + "results.json", JSON.stringify(results, null, 2));
  }
}
const state = async () =>
  await (
    await page.request.get(url + "/api/studio/state?project=signal")
  ).json();
const versionId = () =>
  page
    .locator(".screen")
    .last()
    .locator("iframe")
    .getAttribute("title")
    .then((t) => t.replace("可操作预览 ", ""));
const frame = () => page.frameLocator("iframe").last();
const motion = () => frame().locator('[data-studio-id="signal-motion"]');
const shot = (name) => page.screenshot({ path: dir + name + ".png" });
const draw = async (n) => {
  const before = (await state()).versions.length;
  const slider = page.getByRole("slider");
  await slider.focus();
  await slider.press("Home");
  for (let i = 0; i < n; i++) await slider.press("ArrowRight");
  await page.getByRole("button", { name: "抽一个版本" }).click();
  await expect
    .poll(async () => (await state()).versions.length)
    .toBeGreaterThan(before);
  const id = (await state()).versions.at(-1).id;
  await expect.poll(versionId).toBe(id);
  await motion().waitFor();
  return (await state()).versions.find((x) => x.id === id);
};
async function toggleMotion() {
  const btn = motion();
  await expect(btn).toHaveAttribute("aria-pressed", /^(true|false)$/);
  const initial = await btn.getAttribute("aria-pressed");
  await btn.click();
  await expect(btn).not.toHaveAttribute("aria-pressed", initial);
  await btn.click();
  await expect(btn).toHaveAttribute("aria-pressed", initial);
}
const measures = () =>
  frame()
    .locator(".window-body")
    .evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.display, s.gridTemplateColumns, s.flexDirection];
    });
let original, B;
try {
  await page.goto(url + "/workbench/?project=signal");
  await motion().waitFor();
  original = await versionId();
  if (process.env.RESUME_TUNE) {
    results.push(
      ...JSON.parse(await fs.readFile(dir + "results.json")).filter(
        (x) => x.pass,
      ),
    );
    B = (await state()).versions.find((x) => x.id === process.env.RESUME_TUNE);
  } else {
    await step("首屏与原始业务操作", async () => {
      await shot("01-entry");
      await toggleMotion();
      const fav = page.getByRole("button", { name: "☆ 收藏" });
      if (await fav.count()) await fav.click();
      return original;
    });
    await step("大胆档的 B 与原版同视口操作", async () => {
      const originalLayout = await measures();
      B = await draw(85);
      await toggleMotion();
      const fav = page.getByRole("button", { name: "☆ 收藏" });
      if (await fav.count()) await fav.click();
      await page.getByRole("button", { name: "选这版继续抽" }).click();
      await page.getByLabel("并排对照").selectOption(original);
      await shot("02-compare");
      await page.getByLabel("并排对照").selectOption("");
      return { B, originalLayout, candidateLayout: await measures() };
    });
    await step("从 B 抽取幅度 0", async () => {
      const child = await draw(0);
      expect(child.parent).toBe(B.id);
      expect(child.css).toBe(B.css);
      await shot("03-zero");
      return child;
    });
    await step("锁住布局并仅调整所选元素", async () => {
      await page.getByLabel("布局", { exact: true }).check();
      await page.getByRole("button", { name: "选元素", exact: true }).click();
      await frame().locator("#message-title").click();
      const light = await draw(20);
      expect(light.parent).toBe(B.id);
      expect(light.scope).toContain("message-title");
      expect(light.locks).toContain("layout");
      expect(light.css).not.toBe(B.css);
      await shot("04-local");
      return light;
    });
  }
  await step("刷新收藏与单属性手调", async () => {
    await page.reload();
    await expect
      .poll(() => page.locator(".version").filter({ hasText: "★" }).count())
      .toBeGreaterThanOrEqual(2);
    await page
      .locator(".version")
      .filter({ has: page.locator("b", { hasText: B.label || B.id }) })
      .first()
      .click();
    await page.getByText("主题与手调", { exact: true }).click();
    await page
      .getByLabel("属性", { exact: true })
      .selectOption("border-radius");
    await page.getByLabel("CSS 值").fill("18px");
    await page.getByRole("button", { name: "保存手调版" }).click();
    await expect.poll(versionId).not.toBe(B.id);
    const sid = await versionId(),
      t = (await state()).versions.find((x) => x.id === sid);
    expect(t.parent).toBe(B.id);
    await page.getByRole("button", { name: "选这版继续抽" }).click();
    const next = await draw(0);
    expect(next.parent).toBe(t.id);
    expect(next.css).toBe(t.css);
    await shot("05-tuned");
    return { t, next };
  });
} finally {
  const vid = page.video();
  await ctx.close();
  await fs.rename(
    await vid.path(),
    dir + (process.env.RESUME_TUNE ? "tune.webm" : "interaction.webm"),
  );
  await browser.close();
}
