import assert from "node:assert/strict";
import fs from "node:fs";
import { session, evidence, hosts, sleep } from "./session.mjs";
import { configure, launch, waitForJob, drag } from "./source-flow.mjs";
import { review, commitUndo, snapshot, preserve, write } from "./receipts.mjs";
const host = hosts[0];
const baseline = snapshot(host);
assert.ok(baseline.clean && baseline.trees === 1);
const folder = evidence + "/phase3/transaction-" + Date.now();
fs.mkdirSync(folder, { recursive: true });
const s = await session("transaction-check");
let generated;
try {
  await s.resize(1440, 870);
  const selection = await configure(s, host.id, 1, undefined, folder);
  const first = await launch(s, 1);
  if (!process.argv.includes("--direct")) {
    await s.waitFor(
      (state) => state.task.logs.some((log) => log.includes("正在编写源码")),
      60000,
    );
    await s.page
      .locator(".statusbar")
      .getByRole("button", { name: "取消", exact: true })
      .click();
    const result = await s.waitFor(
      (state) => state.task.status === "cancelled",
      75000,
    );
    assert.ok(result.task.retryable);
    const cancelled = folder + "/cancelled";
    fs.mkdirSync(cancelled);
    preserve(cancelled, result);
    assert.deepEqual(snapshot(host), baseline);
    await s.capture(folder + "/cancelled.png");
    console.log("cancelled", result.task.id, result.task.logs.slice(-4));
    await s.page
      .locator(".statusbar")
      .getByRole("button", { name: "重试", exact: true })
      .click();
    await s.waitFor(
      (state) => state.task?.id && state.task.id !== first,
      30000,
    );
  }
  await s.button("任务").click();
  generated = await waitForJob(s, folder);
  write(folder, "selections.json", selection);
  preserve(folder, generated);
  const gesture = await drag(s, host.id);
  console.log("drag", gesture);
  await s.capture(folder + "/dragged.png");
  const plan = await review(s, folder, host, true);
  console.log("verified", plan.id);
  await commitUndo(s, host, folder, baseline, plan);
  await sleep(250);
  assert.deepEqual(s.errors, []);
  console.log("PASS", folder);
} finally {
  if (generated) preserve(folder, generated);
  console.log("shell errors", s.errors);
  await s.close();
  console.log("final", snapshot(host));
}
