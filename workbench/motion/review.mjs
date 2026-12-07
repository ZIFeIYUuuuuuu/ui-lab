import { chromium, expect } from "@playwright/test";
import fs from "node:fs";
const root = "reports/workbench-motion",
  base = process.env.STUDIO_URL || "http://127.0.0.1:5173";
const jobs = fs
  .readdirSync(root)
  .filter((n) => /^[a-f0-9-]{36}$/.test(n))
  .map((n) => JSON.parse(fs.readFileSync(root + "/" + n + "/job.json")))
  .filter((j) => j.execution === "existing-codex-chat" && j.status === "ready");
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const j of jobs) {
    const dir = root + "/" + j.id,
      c = await b.newContext({
        viewport: { width: 1280, height: 800 },
        recordVideo: { dir, size: { width: 1280, height: 800 } },
      }),
      p = await c.newPage();
    try {
      const result = {
        mode: j.mode,
        route: j.route,
        viewport: "1280 × 800",
        execution: j.execution,
      };
      if (j.mode === "复刻") {
        await p.goto(
          base +
            "/knowledge/principles/map-wxad-wxad-21/examples/comparison/index.html",
        );
        await p
          .getByRole("button", { name: "Grace Hopper 人物资料" })
          .first()
          .click();
        await p.waitForTimeout(400);
        await p.keyboard.press("Escape");
        await p.waitForTimeout(400);
        await p.screenshot({ path: dir + "/reference.png" });
        await p.goto(base + "/workbench/?project=motion-" + j.id);
        await p.getByRole("button", { name: "抽一个版本" }).click();
        const frame = p.frameLocator("iframe").last();
        const trigger = frame.locator("#portrait");
        await trigger.click();
        await expect(frame.locator("dialog")).toBeVisible();
        await p.keyboard.press("Escape");
        await expect(frame.locator("dialog")).not.toBeVisible();
        result.iframeURL = p.frames().at(-1).url();
        if (
          !result.iframeURL.includes("studioVersion=") ||
          result.iframeURL.includes("studioVersion=A&")
        )
          throw Error("仍处于原版");
        await p.screenshot({ path: dir + "/candidate.png" });
      } else if (j.mode === "优化") {
        const motion = [];
        for (const page of [jobs.find((x) => x.id === j.parent), j]) {
          await p.goto(base + page.route);
          await p.locator("#portrait").click();
          await p.waitForTimeout(100);
          await p.keyboard.press("Escape");
          motion.push(
            await p
              .locator("dialog")
              .evaluate((n) => ({
                open: n.open,
                rate: n.querySelector("img").getAnimations()[0]?.playbackRate,
              })),
          );
          await expect(p.locator("dialog")).not.toBeVisible();
          await expect(p.locator("#portrait")).toBeFocused();
        }
        if (motion[0].open || !motion[1].open || motion[1].rate !== -1)
          throw Error(JSON.stringify(motion));
        result.afterEsc = motion;
      } else {
        const effects = [];
        for (const page of [jobs.find((x) => x.id === j.parent), j]) {
          await p.goto(base + page.route);
          await p.locator("#portrait").hover();
          await p.waitForTimeout(250);
          effects.push(
            await p
              .locator("#portrait")
              .evaluate((n) => getComputedStyle(n).transform),
          );
          await p.mouse.move(0, 0);
          await p.keyboard.press("Tab");
          await expect(p.locator("#portrait")).toBeFocused();
          await p.keyboard.press("Enter");
          await p.keyboard.press("Escape");
          await expect(p.locator("dialog")).not.toBeVisible();
        }
        if (effects[0] !== "none" || !effects[1].endsWith("-3)"))
          throw Error(JSON.stringify(effects));
        result.hoverTransform = effects;
      }
      fs.writeFileSync(
        dir + "/browser-check.json",
        JSON.stringify(result, null, 2),
      );
      console.log("PASS", j.mode, JSON.stringify(result));
    } finally {
      const file = await p.video().path();
      await c.close();
      fs.renameSync(file, dir + "/comparison.webm");
    }
  }
} finally {
  await b.close();
}
