import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const url = "http://127.0.0.1:5783",
  browser = await chromium.launch({ channel: "chrome" }),
  ctx = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    recordVideo: { dir, size: { width: 1440, height: 960 } },
  }),
  page = await ctx.newPage();
const local = true,
  key = local ? "local" : "page";
try {
  await page.goto(url + "/workbench/");
  await page.screenshot({ path: dir + "baseline-home.png" });
  await page.goto(url + "/workbench/?project=signal&version=A");
  const base = page.getByRole("button", { name: "选这版继续抽" });
  await base.waitFor();
  if (await base.isEnabled()) await base.click();
  if (local) {
    await page.getByRole("button", { name: "选元素", exact: true }).click();
    await page.frameLocator("iframe").locator("#message-body").click();
  }
  await page.screenshot({ path: dir + "baseline-selection.png" });
  const input = page.getByPlaceholder("例如，让图注更容易读");
  await input.fill(
    local
      ? "只改这段消息正文，把它排成有左侧标记线的电报正文，别挪动外面的按钮。"
      : "把消息窗放在画面左边，留出右边看场景，消息正文和入口分成上下两行，窄屏仍居中。",
  );
  const slide = page.getByRole("slider");
  await slide.focus();
  await slide.press("End");
  await page
    .locator("select")
    .filter({ has: page.locator("option[value=codex]") })
    .selectOption("codex");
  const res = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/studio/draw") && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "抽一个版本" }).click();
  const job = await (await res).json();
  if (!job.id) throw Error(JSON.stringify(job));
  await fs.writeFile(dir + "baseline-job.json", JSON.stringify(job));
  console.log(job);
} finally {
  await ctx.close();
  await page.video().saveAs(dir + "baseline.webm");
  await browser.close();
}
