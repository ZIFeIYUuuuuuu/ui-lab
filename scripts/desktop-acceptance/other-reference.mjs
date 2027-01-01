import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { session, hosts, evidence, sleep } from "./session.mjs";
import { snapshot, preserve, write } from "./receipts.mjs";
import { configure, launch, waitForJob } from "./source-flow.mjs";
import { guest, point } from "./native.mjs";
import { byReference } from "../../workbench/sdk/interaction-registry.js";

const ref = "tabs/an-gooey-tabs";
assert.equal(byReference.has(ref), false);
const folder = path.join(evidence, "phase4", "outside-registry-" + Date.now());
fs.mkdirSync(folder, { recursive: true });
const s = await session("other-ref");
const baseline = snapshot(hosts[0]);
assert.ok(baseline.clean && baseline.trees === 1);
let state;
try {
  await s.resize(1440, 870);
  await configure(s, "Fieldnotes", 1, ref);
  const model = s.page.getByLabel("Codex 模型");
  await model.selectOption("gpt-6.3-astra");
  await s.page.getByLabel("推理强度").selectOption("low");
  await s.page
    .getByPlaceholder("描述要改变的交互与需要保留的行为…")
    .fill(
      "把所选胶融标签的共享悬浮焦点与选中分离的机制带到知识分类。在原有分段筛选上加入跟随 pointerenter 和 focus 的局部临时反馈，移出或失焦回到真实选中项。用微小伸缩表达胶融，禁用滤镜与伪元素，保持文字清晰。保留原有按钮、文字、点击与 Enter 切换，不使用拖动。",
    );
  await s.capture(folder + "/chosen.png");
  await launch(s, 1);
  state = await waitForJob(s, folder);
  preserve(folder, state);
  const page = await guest(s);
  const where = await point(s, ".filter-tabs button:nth-child(2)");
  const first = page.locator(".filter-tabs > button").first();
  const second = page.locator(".filter-tabs > button").nth(1);
  await page.mouse.move(12, 12);
  await sleep(500);
  const options = async () =>
    second.evaluate((button) => {
      const style = getComputedStyle(button);
      return {
        color: style.color,
        background: style.backgroundColor,
        shadow: style.boxShadow,
        transform: style.transform,
        active: button.getAttribute("aria-pressed"),
        attributes: button
          .getAttributeNames()
          .filter((key) => key.startsWith("data-"))
          .map((name) => [name, button.getAttribute(name)]),
      };
    });
  const before = await options();
  await page.mouse.move(where.x, where.y);
  await sleep(390);
  const hover = await options();
  assert.equal(hover.active, "false");
  assert.notDeepEqual(hover, before);
  await s.capture(folder + "/hover.png");
  await page.mouse.move(12, 12);
  await sleep(430);
  const leave = await options();
  assert.deepEqual(leave, before);
  await second.focus();
  await sleep(350);
  const focus = await options();
  assert.equal(focus.active, "false");
  await page.keyboard.press("Enter");
  await sleep(400);
  const chosen = await options();
  assert.equal(chosen.active, "true");
  assert.equal(await first.getAttribute("aria-pressed"), "false");
  await s.capture(folder + "/selected.png");
  write(folder, "actions.json", {
    ref,
    before,
    hover,
    leave,
    focus,
    chosen,
    baseline,
  });
  console.log("reference outside quick registry", folder);
} finally {
  await s.close();
  if (state) preserve(folder, state);
  const restored = snapshot(hosts[0]);
  assert.deepEqual(restored, baseline);
  write(folder, "restored.json", restored);
}
