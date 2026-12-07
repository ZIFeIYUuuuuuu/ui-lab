import { chromium, expect } from "@playwright/test";
import fs from "node:fs";
const base = "http://127.0.0.1:5783",
  dir = "reports/workbench-desktop",
  pid = "motion-a91fd808-04db-4f82-b25c-a467c6c3d34c";
const browser = await chromium.launch({ channel: "chrome" }),
  ctx = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    recordVideo: { dir },
  }),
  p = await ctx.newPage(),
  video = p.video();
const get = async () =>
  (await ctx.request.get(base + "/api/studio/state?project=" + pid)).json();
try {
  await p.goto(base + "/workbench/studio/?project=" + pid + "&version=A");
  await p.locator(".workspace-hint").click();
  await p
    .locator(".workspace-dock")
    .getByRole("button", { name: "抽卡", exact: true })
    .click();
  const panel = p.locator(".panel");
  await panel
    .locator("select")
    .filter({ has: p.locator("option[value=codex]") })
    .selectOption("codex");
  await panel
    .getByPlaceholder("例如，让图注更容易读")
    .fill(
      "为整个图册设计更宽松的阅读版，只在 main 上增加内边距，保留原有业务。",
    );
  async function click(action, name) {
    const wait = p.waitForResponse(
      (r) =>
        r.url().endsWith("/api/studio/" + action) &&
        r.request().method() === "POST",
    );
    await panel.getByRole("button", { name, exact: true }).first().click();
    return (await wait).json();
  }
  const job = await click("draw", "抽一个版本");
  await expect
    .poll(
      async () =>
        (await get()).jobs
          .find((j) => j.id === job.id)
          ?.log.includes("thread.started"),
      { timeout: 60000 },
    )
    .toBeTruthy();
  await click("cancel", "取消任务");
  const retry = await click("retry", "重试");
  await expect
    .poll(
      async () => (await get()).jobs.find((j) => j.id === retry.id)?.status,
      { timeout: 480000, intervals: [2000] },
    )
    .toBe("complete");
  const s = await get(),
    j = s.jobs.find((j) => j.id === retry.id);
  await p.goto(
    base + "/workbench/studio/?project=" + pid + "&version=" + j.result,
  );
  const f = p.frameLocator("iframe");
  await f.locator("#portrait").click();
  await f.locator("dialog[open]").waitFor();
  await p.keyboard.press("Escape");
  await f.locator("dialog[open]").waitFor({ state: "detached" });
  fs.writeFileSync(
    dir + "/retry.json",
    JSON.stringify(
      {
        initial: job.id,
        status: s.jobs.find((j) => j.id === job.id).status,
        retried: retry.id,
        result: j.result,
        source: s.versions.find((v) => v.id === j.result).source,
      },
      null,
      2,
    ),
  );
} finally {
  await ctx.close();
  await video.saveAs(dir + "/retry.webm");
  await browser.close();
}
