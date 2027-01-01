import { session, sleep, hosts } from "./session.mjs";
import { snapshot } from "./receipts.mjs";
import { guest, pick, measureLayout } from "./native.mjs";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";

const dir = path.resolve("reports/shell-2026-12-27/round3/edit");
fs.mkdirSync(dir, { recursive: true });
const before = hosts.map(snapshot);
const s = await session("shell-study");
const { page, waitFor, button } = s;
const results = { before, errors: s.errors };
try {
  await s.resize(1440, 900);
  await s.mount("Fieldnotes");
  const host = await guest(s);
  const selector = ".filter-tabs button:nth-child(2)";
  await pick(s, selector, 0.4, 0.43);
  const control = page.getByRole("slider", { name: "圆角", exact: true });
  await page.locator(".parameters summary").click();
  await control.fill("23");
  await waitFor((v) => v.adjustments.radius === 23);
  await button("保存为候选").click();
  const rejected = await waitFor(
    (v) => v.notice?.level === "error" || !!v.task,
  );
  assert.ok(
    rejected.notice?.level === "error" &&
      rejected.notice.message.includes("定位"),
  );
  await sleep(400);
  assert.equal(rejected.adjustments.radius, 23);
  assert.equal(
    await host
      .locator(selector)
      .evaluate((el) => getComputedStyle(el).borderTopLeftRadius),
    "23px",
  );
  results.rejection = rejected.notice.message;
  await s.capture(dir + "/draft.png");
  await button("重置参数").click();
  await waitFor((v) => !Object.keys(v.adjustments).length);
  await page.locator(".selection .text-action").first().click();
  await waitFor((v) => v.target?.selector === "div.filter-tabs");
  if (!(await control.isVisible()))
    await page.locator(".parameters summary").click();
  await control.fill("15");
  await waitFor((v) => v.adjustments.radius === 15);
  await page.getByLabel("缓动").selectOption("spring");
  await waitFor((v) => v.adjustments.easing === "spring");
  await page.getByLabel("过渡时长").fill("290");
  await waitFor((v) => v.adjustments.duration === 290);
  const read = async (w) =>
    w.locator(".filter-tabs").evaluate((el) => {
      const c = getComputedStyle(el.querySelector("button"));
      return [
        getComputedStyle(el).borderTopLeftRadius,
        c.transitionDuration,
        c.transitionTimingFunction,
      ];
    });
  await sleep(550);
  results.preview = await read(host);
  assert.deepEqual(results.preview.slice(0, 2), ["15px", "0.29s"]);
  await button("保存为候选").click();
  const result = await waitFor(
    (v) =>
      v.task?.status === "complete" ||
      v.task?.status === "error" ||
      v.notice?.level === "error",
    85000,
  );
  assert.equal(
    result.task?.status,
    "complete",
    result.notice?.message || result.cards[0]?.reason,
  );
  assert.equal(result.task.tokens, 0);
  results.adjustTokens = result.task.tokens;
  await sleep(600);
  results.candidate = await read(await guest(s));
  assert.deepEqual(results.candidate, results.preview);
  await s.capture(dir + "/candidate.png");
  await button("审查差异").click();
  await waitFor((v) => v.review?.stage === "prepared");
  await s.capture(dir + "/diff.png");
  results.layout = await measureLayout(s);
  await button("验证两种动效").click();
  const checked = await waitFor(
    (v) => ["verified", "blocked"].includes(v.review?.stage),
    100000,
  );
  assert.equal(checked.review.stage, "verified", checked.review.error);
  results.verdict = checked.review.checks;
  await page.locator(".check-list").scrollIntoViewIfNeeded();
  await s.capture(dir + "/verified.png");
  assert.deepEqual(results.errors, []);
  results.passed = true;
  console.log("draft preserved, saved and verified", results.verdict.length);
} catch (e) {
  console.log((await s.state()).notice);
  await s.capture(dir + "/stopped.png");
  throw e;
} finally {
  await s.close();
  results.after = hosts.map(snapshot);
  fs.writeFileSync(dir + "/results.json", JSON.stringify(results, null, 2));
  assert.deepEqual(results.after, before);
}
