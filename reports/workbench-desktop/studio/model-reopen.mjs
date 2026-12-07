import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url)),
  host = "http://127.0.0.1:5783",
  jobId = JSON.parse(await fs.readFile(dir + "model-job.json")).id,
  b = await chromium.launch({ channel: "chrome" }),
  ctx = await b.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir, size: { width: 1440, height: 900 } },
  }),
  p = await ctx.newPage();
try {
  await p.goto(
    host + "/workbench/studio/?project=signal&version=A&showTools=1",
  );
  const f = p.frameLocator("iframe").first(),
    d = p.locator(".workspace-dock"),
    state = await (
      await p.request.get(host + "/api/studio/state?project=signal")
    ).json(),
    job = state.jobs.find((j) => j.id === jobId);
  expect(job.status).toBe("complete");
  const props = () =>
    f
      .locator("#message-title")
      .evaluate((n) => ({
        weight: getComputedStyle(n).fontWeight,
        spacing: getComputedStyle(n).letterSpacing,
      }));
  await f.locator("#message-title").waitFor();
  const before = await props();
  await d.getByRole("button", { name: "应用", exact: true }).click();
  const row = p
    .locator(".panel article")
    .filter({
      has: p.getByRole("button", {
        name: "打开候选 " + job.result,
        exact: true,
      }),
    });
  await row.getByText("运行输出与源码差异").click();
  await p.screenshot({ path: dir + "model-event.png" });
  await row.getByRole("button", { name: "打开候选 " + job.result }).click();
  await p.locator(".panel").getByRole("button", { name: "收起面板" }).click();
  await expect
    .poll(() => f.locator("style[data-studio-sheet]").textContent())
    .toContain("letter-spacing");
  await f.locator("#message-title").waitFor();
  const after = await props();
  expect(after).not.toEqual(before);
  await p.screenshot({ path: dir + "model-result.png" });
  await d.getByRole("button", { name: "Alt+A" }).click();
  await f.getByRole("button", { name: "Close message" }).click();
  await f.locator(".reopen").click();
  await f.locator("#message-title").waitFor();
  await fs.writeFile(
    dir + "model-result.json",
    JSON.stringify(
      {
        id: job.id,
        parent: job.version,
        result: job.result,
        phase: job.phase,
        lastEvent: job.lastEvent,
        scope: job.fields.scope,
        before,
        after,
        pass: true,
      },
      null,
      2,
    ),
  );
} finally {
  const vid = p.video();
  await ctx.close();
  await fs.rename(await vid.path(), dir + "model-reopen.webm");
  await b.close();
}
