import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url)),
  host = process.env.STUDIO_URL || "http://127.0.0.1:5783",
  kind = process.argv[2] || "signal",
  b = await chromium.launch({ channel: "chrome" }),
  ctx = await b.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir, size: { width: 1440, height: 900 } },
  }),
  p = await ctx.newPage(),
  dock = p.locator(".workspace-dock"),
  f = p.frameLocator("iframe").first(),
  result = { kind };
try {
  await p.goto(
    host + "/workbench/studio/?project=" + kind + "&version=A&showTools=1",
  );
  await dock.waitFor();
  await dock.getByRole("button", { name: "选元素" }).click();
  if (kind === "signal") {
    await f.locator("#message-title").waitFor();
    await f.locator(".grain").evaluate((el) => document.fonts.ready);
    const clock = () =>
      f.locator(".grain").evaluate((el) => el.getAnimations()[0]?.currentTime);
    const capture = async (name) => {
      const bytes = await p.screenshot({
        path: dir + name + ".png",
        clip: { x: 70, y: 80, width: 370, height: 260 },
      });
      return createHash("sha256").update(bytes).digest("hex");
    };
    result.running = await capture("playing");
    await dock.getByRole("button", { name: "暂停" }).click();
    await expect
      .poll(() =>
        f.locator(".grain").evaluate((el) => el.getAnimations()[0]?.playState),
      )
      .toBe("paused");
    result.frozen = await capture("frozen1");
    result.clock = await clock();
    await p.waitForTimeout(750);
    expect(await capture("frozen2")).toBe(result.frozen);
    expect(await clock()).toBe(result.clock);
    await dock.getByRole("button", { name: "继续" }).click();
    await expect.poll(clock).toBeGreaterThan(result.clock);
    await expect.poll(() => capture("resumed")).not.toBe(result.frozen);
  } else {
    const video = f.locator("video").first();
    await video.waitFor();
    await f
      .getByRole("button", { name: /原速看录屏/ })
      .first()
      .click();
    await expect
      .poll(() => video.evaluate((v) => v.currentTime))
      .toBeGreaterThan(0.15);
    await dock.getByRole("button", { name: "暂停" }).click();
    await expect.poll(() => video.evaluate((v) => v.paused)).toBe(true);
    result.clock = await video.evaluate((v) => v.currentTime);
    await p.waitForTimeout(600);
    expect(await video.evaluate((v) => v.currentTime)).toBe(result.clock);
    await p.screenshot({ path: dir + "video-frozen.png" });
    await dock.getByRole("button", { name: "继续" }).click();
    await expect
      .poll(() => video.evaluate((v) => v.currentTime))
      .toBeGreaterThan(result.clock);
    result.resumed = await video.evaluate((v) => v.currentTime);
  }
  result.pass = true;
  console.log(result);
} finally {
  await fs.writeFile(
    dir + kind + "-pause.json",
    JSON.stringify(result, null, 2),
  );
  const v = p.video();
  await ctx.close();
  await fs.rename(await v.path(), dir + kind + "-pause.webm");
  await b.close();
}
