import fs from "node:fs";
import assert from "node:assert/strict";
import { hosts, session, sleep } from "./session.mjs";
import { waitForJob } from "./source-flow.mjs";
import { guest, pick } from "./native.mjs";
import { snapshot, write } from "./receipts.mjs";
const host = hosts[1],
  baseline = snapshot(host);
const root = "reports/p0-2026-12-23/local-" + Date.now();
fs.mkdirSync(root, { recursive: true });
const s = await session("continuous1");
try {
  await s.resize(1440, 870);
  await s.mount(host.id);
  const selector = ".lg-header-caption";
  await pick(s, selector, 0.43, 0.42);
  const panel = s.page.locator(".parameters");
  await panel.locator("summary").click();
  const measure = async () =>
    (await guest(s))
      .locator(selector)
      .evaluate((el) => [
        getComputedStyle(el).fontSize,
        getComputedStyle(el).letterSpacing,
      ]);
  const before = await measure();
  await panel.getByRole("slider", { name: "字号" }).fill("18");
  await sleep(250);
  await panel.getByRole("slider", { name: "字间距" }).fill("2");
  await sleep(400);
  const preview = await measure();
  console.log("preview", before, preview, (await s.state()).connection);
  assert.deepEqual(preview, ["18px", "2px"]);
  await s.capture(root + "/preview.png");
  await s.button("保存为候选").click();
  const begin = await s.waitFor((v) => v.task || v.notice?.level === "error");
  if (!begin.task) throw Error(begin.notice.message);
  const done = await waitForJob(s, root);
  const saved = await measure();
  assert.equal(done.task.tokens, 0);
  assert.deepEqual(saved, preview);
  write(root, "local.json", {
    before,
    preview,
    saved,
    tokens: done.task.tokens,
  });
  console.log("PASS", root);
} catch (e) {
  await s.capture(root + "/failure.png");
  throw e;
} finally {
  await s.close();
  assert.deepEqual(snapshot(host), baseline);
}
