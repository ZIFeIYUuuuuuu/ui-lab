import { chromium } from "@playwright/test";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "reports/workbench-desktop",
  base = "http://127.0.0.1:5783",
  id = "e1ce9fda-769e-4375-9e89-f4895dd437b8",
  pid = "motion-" + id;
const browser = await chromium.launch({ channel: "chrome" }),
  ctx = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    recordVideo: { dir, size: { width: 1440, height: 960 } },
  }),
  p = await ctx.newPage(),
  video = p.video(),
  route = "/workbench/motion/results/" + id + "/index.html";
const btn = (n) => p.getByRole("button", { name: n, exact: true });
try {
  await p.goto(base + route);
  await p.locator("#portrait img").waitFor();
  await p.screenshot({ path: dir + "/before.png" });
  await p.goto(base + "/workbench/studio/?project=" + pid);
  await p.getByLabel("照片裁切").check();
  await btn("选元素").click();
  await p.frameLocator("iframe").locator("#portrait strong").click();
  await btn("抽一个版本").click();
  await p.getByRole("heading", { name: "正在看 B", exact: true }).waitFor();
  await btn("留批注").click();
  await p.frameLocator("iframe").locator("#portrait strong").click();
  await p
    .getByPlaceholder("指出想修改的地方")
    .fill("把这个名字的颜色改为 #554477，保留原有照片裁切和交互。");
  await btn("保存批注").click();
  await btn("抽 UI").click();
  await btn("抽一个版本").click();
  await p.getByRole("heading", { name: "正在看 C", exact: true }).waitFor();
  await p
    .locator("button.version")
    .filter({ has: p.locator("b", { hasText: /^B$/ }) })
    .click();
  await btn("应用").click();
  const pending = p.waitForResponse(
    (r) =>
      r.request().method() === "POST" && r.url().endsWith("/api/studio/apply"),
  );
  await btn("应用到项目").click();
  const job = await (await pending).json();
  assert(job.id);
  fs.writeFileSync(dir + "/apply-job.json", JSON.stringify(job));
  console.log(job);
  const end = Date.now() + 600000;
  let j;
  do {
    j = (
      await (
        await ctx.request.get(base + "/api/studio/state?project=" + pid)
      ).json()
    ).jobs.find((x) => x.id === job.id);
    if (j.status !== "running") break;
    await p.waitForTimeout(1500);
  } while (Date.now() < end);
  assert.equal(j.status, "review", j.error);
  await p.goto(base + route);
  const style = await p
    .locator("#portrait strong")
    .evaluate((el) => ({
      color: getComputedStyle(el).color,
      padding: getComputedStyle(el).padding,
    }));
  assert.equal(style.color, "rgb(85, 68, 119)");
  await p.screenshot({ path: dir + "/after.png" });
  await p.locator("#portrait").click();
  await p.locator("dialog[open]").waitFor();
  await p.keyboard.press("Escape");
  await p.locator("dialog[open]").waitFor({ state: "detached" });
  fs.writeFileSync(
    dir + "/applied.json",
    JSON.stringify({ job: job.id, style, originalRoute: route }),
  );
} finally {
  await ctx.close();
  await video.saveAs(dir + "/apply.webm");
  await browser.close();
}
