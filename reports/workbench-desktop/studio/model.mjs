import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url)),
  b = await chromium.launch({ channel: "chrome" }),
  ctx = await b.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir, size: { width: 1440, height: 900 } },
  }),
  p = await ctx.newPage(),
  host = process.env.STUDIO_URL || "http://127.0.0.1:5783";
try {
  await p.goto(host + "/workbench/studio/?project=signal&version=A");
  const f = p.frameLocator("iframe");
  await f.locator("#message-title").waitFor();
  await f.locator("#message-title").click();
  await p.keyboard.press("Alt+a");
  await f.locator("#message-title").click();
  const panel = p.locator(".panel");
  await panel
    .locator("select")
    .filter({ has: p.locator("option[value=codex]") })
    .selectOption("codex");
  await panel
    .getByPlaceholder("例如，让图注更容易读")
    .fill("只调整 MESSAGE 标题的字距和字重，让标题像精密电台的铭牌。");
  const res = p.waitForResponse(
    (r) =>
      r.url().endsWith("/api/studio/draw") && r.request().method() === "POST",
  );
  await panel.getByRole("button", { name: "抽一个版本" }).click();
  const result = await (await res).json();
  expect(result.id).toBeTruthy();
  await fs.writeFile(dir + "model-job.json", JSON.stringify(result, null, 2));
  console.log(result);
  await p.screenshot({ path: dir + "model-submitted.png" });
} finally {
  const v = p.video();
  await ctx.close();
  await fs.rename(await v.path(), dir + "model-submit.webm");
  await b.close();
}
