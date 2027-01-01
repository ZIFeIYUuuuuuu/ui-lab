import fs from "node:fs";
import assert from "node:assert/strict";
import { session, sleep } from "./session.mjs";
import { guest, pick, point, measureLayout } from "./native.mjs";
import { rubber } from "./source-flow.mjs";
const s = await session("catalog-live");
const folder = "reports/continuous-2026-12-23/demo-" + Date.now();
fs.mkdirSync(folder, { recursive: true });
try {
  await s.resize(1440, 870);
  await s.mount("Fieldnotes");
  const host = await guest(s);
  await pick(s, ".filter-tabs button:nth-child(2)", 0.42, 0.44);
  await s.page.locator(".selection .text-action").first().click();
  await s.waitFor((v) => v.target?.selector === "div.filter-tabs");
  await s.button("组件").click();
  const first = await s.page
    .locator("[data-reference]")
    .evaluateAll((rows) => rows.slice(0, 6).map((r) => r.dataset.reference));
  console.log("recommended", first);
  assert.ok(first.some((id) => id.startsWith("tabs/")));
  await s.page.getByLabel("搜索组件").fill(rubber);
  await s.page.locator('[data-demo="' + rubber + '"]').click();
  const ready = await s.waitFor(
    (v) => v.demo || v.notice?.level === "error",
    60000,
  );
  if (!ready.demo) throw Error(ready.notice?.message);
  const page = await guest(s);
  const selector = "button[aria-checked=true]";
  await page.locator(selector).waitFor();
  await s.capture(folder + "/before.png");
  const before = await page.locator(selector).textContent();
  const { x, y } = await point(s, "button[aria-checked=false]");
  await page.mouse.click(x, y);
  await sleep(800);
  const after = await page.locator(selector).textContent();
  assert.notEqual(before, after);
  await s.capture(folder + "/after.png");
  const layout = await measureLayout(s);
  await s.page.locator('[data-reference="' + rubber + '"]').click();
  await s.button("演示中 · 返回项目").click();
  const final = await s.waitFor(
    (v) => !v.demo && v.references.includes(rubber),
  );
  assert.equal(final.target.selector, "div.filter-tabs");
  assert.equal(await guest(s), host);
  fs.writeFileSync(
    folder + "/result.json",
    JSON.stringify(
      {
        first,
        before,
        after,
        layout,
        returned: final.target.selector,
        reference: final.references,
      },
      null,
      2,
    ),
  );
  console.log("PASS", folder, before, after);
} finally {
  await s.close();
}
