import assert from "node:assert/strict";
import { session, evidence, sleep } from "./session.mjs";
import { guest, point, measureLayout } from "./native.mjs";
import { write } from "./receipts.mjs";
if (!process.env.UI_LAB_BUNDLED_NODE)
  throw Error("仅用于验证 Electron 内置的 Node");
const s = await session("bundled-node");
const rows = [];
try {
  for (const name of ["Fieldnotes", "Moyag OS"]) {
    try {
      await s.mount(name);
      const host = await guest(s);
      const selector = name === "Fieldnotes" ? ".filter-tabs" : ".lg-methods";
      const target = await point(s, selector + " button:nth-child(2)");
      await host.mouse.click(target.x, target.y);
      await sleep(260);
      const switched = await target.locator.getAttribute("aria-pressed");
      rows.push({ name, switched, layout: await measureLayout(s) });
      assert.equal(switched, "true");
      console.log(name, "rendered + switched");
    } catch (error) {
      rows.push({ name, error: error.message.slice(0, 184) });
      console.log(name, error.message.slice(0, 184));
    }
  }
} finally {
  write(evidence + "/phase4", "default-runtime.json", rows);
  await s.close();
}
assert.ok(rows.length === 2 && rows.every((row) => row.switched === "true"));
