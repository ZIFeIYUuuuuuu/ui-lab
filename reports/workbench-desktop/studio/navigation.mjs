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
  f = p.frameLocator("iframe").first(),
  d = p.locator(".workspace-dock"),
  results = {};
try {
  await p.goto(
    "http://127.0.0.1:5783/workbench/studio/?project=portrait&version=A",
  );
  await f.getByRole("link", { name: /返回知识文章/ }).click();
  await expect
    .poll(() => new URL(p.url()).searchParams.get("page"))
    .toContain("#/knowledge/");
  results.page = new URL(p.url()).searchParams.get("page");
  await p.reload();
  await f.locator("style[data-studio-preview]").waitFor({ state: "attached" });
  await f.locator("body").click({ position: { x: 8, y: 8 } });
  await p.keyboard.press("Alt+a");
  await d.waitFor();
  await p.screenshot({ path: dir + "navigated.png" });
  await ctx.setOffline(true);
  await expect(
    p.getByRole("alert").filter({ hasText: "连接中断" }),
  ).toBeVisible();
  expect(await p.locator("iframe").count()).toBe(1);
  await p.screenshot({ path: dir + "offline.png" });
  await ctx.setOffline(false);
  await expect(
    p.getByRole("alert").filter({ hasText: "连接中断" }),
  ).toHaveCount(0);
  results.restored = true;
  await d.getByRole("button", { name: "Alt+A" }).click();
  await expect(d).toBeHidden();
  results.pass = true;
  console.log(results);
} finally {
  await fs.writeFile(dir + "navigation.json", JSON.stringify(results, null, 2));
  const video = p.video();
  await ctx.close();
  await fs.rename(await video.path(), dir + "navigation.webm");
  await b.close();
}
