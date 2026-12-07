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
  f = p.frameLocator("iframe"),
  route =
    "/knowledge/principles/map-emil-you-dont-need-animations-3/examples/avoid/index.html",
  result = { route };
try {
  await p.goto(
    "http://127.0.0.1:5783/workbench/studio/?project=portrait&version=A&showTools=1&page=" +
      encodeURIComponent(route),
  );
  await f.locator("html[data-studio-mode=pick]").waitFor({ state: "attached" });
  const dock = p.locator(".workspace-dock");
  await dock.getByRole("button", { name: "选元素" }).click();
  await expect(f.locator("html")).toHaveAttribute("data-studio-mode", "browse");
  const input = f.getByRole("textbox", { name: "待处理批注" });
  await input.fill("正在走查已归档与待处理的切换");
  await dock.getByRole("button", { name: "暂停" }).click();
  const anim = () =>
    input.evaluate((el) =>
      el.parentElement
        .getAnimations()
        .map((a) => ({
          type: a.constructor.name,
          state: a.playState,
          t: a.currentTime,
          duration: a.effect.getTiming().duration,
        })),
    );
  await expect
    .poll(anim)
    .toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          state: "paused",
          type: "Animation",
          duration: 600,
        }),
      ]),
    );
  result.frozen = await anim();
  await p.waitForTimeout(700);
  expect(await anim()).toEqual(result.frozen);
  await dock.getByRole("button", { name: "继续" }).click();
  await expect
    .poll(async () => (await anim()).filter((a) => a.state === "paused").length)
    .toBe(0);
  await expect.poll(async () => (await anim()).length).toBe(0);
  await f.getByRole("tab", { name: "已归档" }).click();
  await f.getByRole("textbox", { name: "已归档批注" }).fill("已复核");
  result.pass = true;
} finally {
  await fs.writeFile(dir + "waapi.json", JSON.stringify(result, null, 2));
  const v = p.video();
  await ctx.close();
  await fs.rename(await v.path(), dir + "waapi.webm");
  await b.close();
}
