import { session, hosts, sleep } from "./session.mjs";
import { guest, point, measureLayout } from "./native.mjs";
import { testHost, drag, waitForJob } from "./source-flow.mjs";
import { write, snapshot } from "./receipts.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const profile = process.argv[2];
assert(/^(?:decision|scan)-[01]-\d+$/.test(profile));
const dir =
  (profile.startsWith("scan-")
    ? "reports/scan-2026-12-31/"
    : "reports/decision-2026-12-31/") + profile;
const host = hosts[Number(profile.split("-")[1])],
  cfg = testHost[host.id];
const selected = JSON.parse(fs.readFileSync(dir + "/comparison.json")).kept;
const root = dir + "/controls-" + Date.now();
fs.mkdirSync(root);
const baseline = snapshot(host);
assert.equal(baseline.clean, true);
assert.equal(baseline.trees, 1);
const s = await session(profile, true),
  click = (label) => s.button(label).click();
const result = { profile, selected, checks: [], baseline };
try {
  await s.resize(1440, 880);
  await s.mount(host.id);
  await s.page.locator(".sidebar .tree-link").click();
  await s.page.locator('[data-version="' + selected + '"]').click();
  await click("打开此版");
  const started = await s.waitFor(
    (v) => v.task || v.notice?.level === "error",
    55000,
  );
  if (!started.task) throw Error(started.notice.message);
  const current = await waitForJob(s, root);
  assert(
    current.cards.some(
      (c) => c.versionId === selected && c.id === current.current,
    ),
  );
  assert.equal(current.task.tokens, 0);
  result.reopened = current.current;
  if (await s.button("返回设计").isVisible()) await click("返回设计");
  const page = await guest(s);
  const tabs = page.locator(cfg.target + " button");
  const selectedIndex = () =>
    tabs.evaluateAll(
      (nodes) =>
        nodes.findIndex((n) => n.getAttribute("aria-pressed") === "true") + 1,
    );
  for (const mode of ["no-preference", "reduce"]) {
    if ((await s.state()).motion !== mode) {
      await click(mode === "reduce" ? "普通动态" : "减弱动态");
      await s.waitFor((v) => v.motion === mode);
    }
    assert.equal(
      await page.evaluate(
        () => matchMedia("(prefers-reduced-motion: reduce)").matches,
      ),
      mode === "reduce",
    );
    const key = async (n, k, expected) => {
      await tabs.nth(n - 1).focus();
      await page.keyboard.press(k);
      await sleep(400);
      assert.equal(await selectedIndex(), expected);
    };
    await key(2, "Enter", 2);
    await key(1, "Space", 1);
    const forward = await drag(s, host.id, 1, 2, root);
    const style = await tabs.evaluateAll((list) =>
      list.slice(0, 2).map((n) => {
        const c = getComputedStyle(n);
        return [
          c.backgroundColor,
          c.color,
          c.boxShadow,
          c.borderBottomColor,
          c.transitionDuration,
        ];
      }),
    );
    assert.notDeepEqual(style[0].slice(0, 4), style[1].slice(0, 4));
    await s.capture(root + "/selection-" + mode + ".png");
    const reverse = await drag(s, host.id, 2, 1, root);
    for (const n of [2, 1]) {
      const p = await point(s, cfg.target + " button:nth-child(" + n + ")");
      await page.mouse.click(p.x, p.y);
      await sleep(330);
      assert.equal(await selectedIndex(), n);
    }
    result.checks.push({
      mode,
      keys: ["Enter", "Space"],
      click: [2, 1],
      forward,
      reverse,
      style,
      layout: await measureLayout(s),
    });
    console.log("PASS", host.id, mode, style);
  }
  result.ok = true;
} catch (error) {
  result.error = error.message;
  console.log("Error", error.message);
  await s.capture(root + "/failure.png").catch(() => {});
  throw error;
} finally {
  await s.close();
  result.final = snapshot(host);
  result.errors = s.errors;
  write(root, "result.json", result);
  assert.deepEqual(result.final, baseline);
  assert.deepEqual(s.errors, []);
}
