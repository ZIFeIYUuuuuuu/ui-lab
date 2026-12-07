import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url)),
  base = process.env.STUDIO_URL || "http://127.0.0.1:5783",
  mode = process.argv[2],
  report = {},
  sessions = [];
const key = '[data-studio-id="portrait-caption-motion"]',
  otherKey = '[data-studio-id="portrait-caption-instant"]',
  host = (p) => p.frameLocator("iframe").last(),
  btn = (p, n) => p.getByRole("button", { name: n, exact: true }),
  label = (p, n) => p.getByLabel(n, { exact: true });
const stamp = new Date().toISOString(),
  note = "保留图注与照片的对应关系 · " + stamp,
  reply = "我在第二个窗口看到了同一条图注。";
async function session(width) {
  const b = await chromium.launch({ channel: "chrome" }),
    c = await b.newContext({
      permissions: ["clipboard-read", "clipboard-write"],
      viewport: { width, height: 900 },
      recordVideo: { dir, size: { width, height: 900 } },
    }),
    p = await c.newPage();
  p.setDefaultTimeout(8500);
  sessions.push({ b, c, p });
  return p;
}
async function goto(p, project = "portrait", v = "B") {
  await p.goto(
    base + "/workbench/studio/?project=" + project + "&version=" + v,
  );
  await host(p)
    .locator(project === "portrait" ? key : ".titlebar h1")
    .waitFor();
}
async function tools(p) {
  await p.keyboard.press("Alt+a");
  await btn(p, "评论").waitFor();
}
async function act(p, action, fn) {
  const [r] = await Promise.all([
    p.waitForResponse(
      (r) =>
        r.url().endsWith("/api/studio/" + action) &&
        r.request().method() === "POST",
      { timeout: 18000 },
    ),
    fn(),
  ]);
  const data = await r.json();
  if (!r.ok()) throw Error(JSON.stringify(data));
  return data;
}
async function comment(p, sel, text) {
  await btn(p, "评论").click();
  await host(p).locator(sel).click();
  await label(p, "原处评论").fill(text);
  return act(p, "comment", () => btn(p, "保存批注").click());
}
async function verify07() {
  const a = await session(1440),
    b = await session(1024);
  for (const p of [a, b]) {
    await goto(p);
    await tools(p);
  }
  await host(a).locator(key).hover();
  await host(b).locator(key).hover();
  for (const p of [a, b])
    await expect(
      host(p)
        .locator(
          '.peer[data-target="[data-studio-id=portrait-caption-motion]"]',
        )
        .first(),
    ).toBeVisible();
  report.widths = await Promise.all(
    [a, b].map((p) =>
      p
        .locator("iframe")
        .last()
        .evaluate((n) => n.contentWindow.innerWidth),
    ),
  );
  report.first = await comment(a, key, note);
  await btn(b, "讨论").click();
  const card = (p) => p.locator("article").filter({ hasText: note }).last();
  await card(b).getByLabel("回复").fill(reply);
  report.reply = await act(b, "reply", () =>
    card(b).getByRole("button", { name: "提交回复" }).click(),
  );
  await a.reload();
  await host(a).locator(key).waitFor();
  await tools(a);
  await btn(a, "讨论").click();
  await expect(card(a)).toContainText(reply);
  await card(a).getByText("定位", { exact: true }).click();
  await expect(host(a).locator(".ring").first()).toHaveAttribute(
    "data-target",
    "[data-studio-id=portrait-caption-motion]",
  );
  await a.screenshot({ path: dir + "relocated.png" });
  await card(a).getByText("复制", { exact: true }).click();
  report.exported = JSON.parse(
    await a.evaluate(() => navigator.clipboard.readText()),
  );
  await btn(a, "复制整批报告").click();
  const all = JSON.parse(
    await a.evaluate(() => navigator.clipboard.readText()),
  );
  expect(all.comments.some((c) => c.id === report.exported.id)).toBeTruthy();
  await fs.writeFile(dir + "comments.json", JSON.stringify(all, null, 2));
  await b.screenshot({ path: dir + "reply.png" });
}
async function verify06() {
  const p = await session(1440);
  for (const v of ["A", "B"]) {
    await goto(p, "portrait", v);
    const photo = host(p).locator("[data-studio-id=portrait-card-motion]");
    await host(p)
      .getByRole("button", { name: "Grace Hopper 人物资料" })
      .first()
      .click();
    await expect(host(p).locator(".PhotoView-Portal")).toBeVisible();
    await p.keyboard.press("Escape");
    await expect(host(p).locator(".PhotoView-Portal")).not.toBeVisible();
    await tools(p);
    await btn(p, "抽卡").click();
    const fave = btn(p, "☆ 收藏");
    if (await fave.count()) await act(p, "favorite", () => fave.click());
    await expect(btn(p, "★ 已收藏")).toBeVisible();
    await p.reload();
    await host(p).locator(key).waitFor();
    await tools(p);
    await btn(p, "抽卡").click();
    await expect(btn(p, "★ 已收藏")).toBeVisible();
    report[v] = "打开肖像、Esc、收藏、刷新后仍已收藏";
  }
  await goto(p, "portrait", "B");
  await tools(p);
  await host(p).locator(key).click();
  await btn(p, "抽卡").click();
  await p.getByText("主题与手调", { exact: true }).click();
  await label(p, "属性").selectOption("font-size");
  await label(p, "CSS 值").fill("23px");
  report.tune = await act(p, "tune", () => btn(p, "保存手调版").click());
  await expect(host(p).locator(key)).toHaveCSS("font-size", "23px");
  await p.screenshot({ path: dir + "tuned.png" });
  await btn(p, "抽一个版本").click();
  await expect
    .poll(() => new URL(p.url()).searchParams.get("version"))
    .not.toBe(report.tune.id);
  const state = await (
    await p.request.get(base + "/api/studio/state?project=portrait")
  ).json();
  report.draw = state.versions.find(
    (v) => v.id === new URL(p.url()).searchParams.get("version"),
  );
  expect(report.draw.parent).toBe(report.tune.id);
}
async function verify08() {
  const p = await session(1440);
  await goto(p);
  await tools(p);
  report.first = await comment(p, key, note + " · 展开的姓名");
  report.second = await comment(p, otherKey, note + " · 即时打开的姓名");
  await goto(p, "signal", "A");
  await tools(p);
  report.signal = await comment(p, ".titlebar h1", note + " · MESSAGE");
  const state = async (project) =>
    (
      await (
        await p.request.get(base + "/api/studio/state?project=" + project)
      ).json()
    ).comments;
  const portraits = await state("portrait"),
    signals = await state("signal");
  const one = portraits.find((c) => c.text === note + " · 展开的姓名"),
    two = portraits.find((c) => c.text === note + " · 即时打开的姓名");
  expect(one.target.label).toBe(two.target.label);
  expect(one.target.selector).not.toBe(two.target.selector);
  expect(signals.some((c) => c.id === one.id)).toBe(false);
  expect(portraits.some((c) => c.id === report.signal.id)).toBe(false);
  report.targets = [one.target, two.target];
  await goto(p);
  const popup = p.waitForEvent("popup");
  await host(p)
    .locator(key)
    .click({ modifiers: ["Alt"] });
  const doc = await popup;
  await doc.waitForLoadState();
  report.doc = doc.url();
  await doc.close();
  await tools(p);
  await host(p).locator(key).click();
  await btn(p, "抽卡").click();
  await p.getByText("主题与手调", { exact: true }).click();
  await label(p, "属性").selectOption("font-size");
  await label(p, "CSS 值").fill("22px");
  report.tune = await act(p, "tune", () => btn(p, "保存手调版").click());
  await expect(host(p).locator(key)).toHaveCSS("font-size", "22px");
  await btn(p, "复制 CSS").click();
  const css = await p.evaluate(() => navigator.clipboard.readText());
  expect(css).toContain("22px");
  const rule = await act(p, "rules", () => btn(p, "导出设计约定").click());
  report.rules = rule;
  expect(await fs.readFile(rule.dir + "/theme.css", "utf8")).toBe(css);
  for (const f of ["theme.css", "Design.md", "Rules.md", "theme.json"])
    await fs.copyFile(rule.dir + "/" + f, dir + f);
  const other = p.waitForEvent("popup");
  await p.getByRole("link", { name: "在另一页预览主题" }).click();
  const page = await other;
  await expect(page.locator(key)).toHaveCSS("font-size", "22px");
  report.crossPage = page.url();
  await page.screenshot({ path: dir + "cross-page.png" });
  await page.close();
}
try {
  await { "06": verify06, "07": verify07, "08": verify08 }[mode]();
  report.pass = true;
} catch (e) {
  report.error = String(e);
  process.exitCode = 1;
} finally {
  console.log(mode, report.pass || report.error);
  await fs.writeFile(dir + mode + ".json", JSON.stringify(report, null, 2));
  for (const [i, { p, c, b }] of sessions.entries()) {
    const v = p.video();
    await c.close();
    await fs.rename(await v.path(), dir + mode + "-" + i + ".webm");
    await b.close();
  }
}
