import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { sleep } from "./session.mjs";
import { pick, guest, point, chooseReference } from "./native.mjs";

export const rubber = "tabs/rb-rubber-segment";
export const testHost = {
  Fieldnotes: {
    target: ".filter-tabs",
    lock: ".catalog-heading h1",
    selector: "div.filter-tabs",
    result: ".knowledge-row",
  },
  "Moyag OS": {
    target: ".lg-methods",
    lock: ".lg-intro h1",
    selector: "div.lg-methods",
    result: ".lg-methods button[aria-pressed=true]",
  },
};
export async function configure(s, name, count, ref = rubber, folder = null) {
  const config = testHost[name];
  await s.mount(name);
  await s.waitFor((state) => state.connection.phase === "online", 50000);
  const locked = await pick(s, config.lock, 0.32, 0.44);
  await s.button("锁定部件").click();
  await s.waitFor((state) => state.locks.length === 1);
  const target = await pick(
    s,
    config.target + " button:nth-child(2)",
    0.38,
    0.44,
    folder ? folder + "/pick.png" : null,
  );
  assert.ok(
    target.parentGroups.find((row) => row.selector === config.selector),
  );
  await s.page.locator(".selection .text-action").first().click();
  await s.waitFor((state) => state.target?.selector === config.selector);
  await s.button("源码抽卡").click();
  await chooseReference(s, ref);
  await s.page.getByLabel("推理强度").selectOption("low");
  await s.page
    .getByPlaceholder("描述要改变的交互与需要保留的行为…")
    .fill(
      "给现有分段控件做真正的弹性拖选。松手切换到指针所在项，直接调用原有状态回调一次，拖后不需要确认。原本点击、键盘 Enter 和禁用状态都保留。减弱动态保留高对比静态胶囊。保留容器高度和间距，文字黑白对比清楚。",
    );
  await s.button(count + " 版").click();
  await s.button("生成 " + count + " 版").waitFor();
  if (folder) await s.capture(folder + "/selection.png");
  return {
    lock: locked.selector,
    target: target.selector,
    group: config.selector,
  };
}
export async function launch(s, count) {
  await s.button("生成 " + count + " 版").click();
  const submitted = await s.waitFor(
    (state) => !!state.task || state.notice?.level === "error",
    30000,
  );
  if (!submitted.task) throw Error(submitted.notice?.message || "没有创建任务");
  console.log("Submitted", submitted.task.id);
  return submitted.task.id;
}
export async function waitForJob(s, folder) {
  let current = await s.state(),
    mark = "";
  for (let i = 0; i < 740; i++) {
    const line = current.task?.logs.at(-1);
    if (line && line !== mark) {
      console.log(line);
      mark = line;
    }
    if (current.task?.status !== "running") break;
    if (i === 10 && folder) await s.capture(folder + "/generating.png");
    await sleep(1050);
    current = await s.state();
  }
  if (folder)
    fs.writeFileSync(
      path.join(folder, "draw.json"),
      JSON.stringify({ task: current.task, cards: current.cards }, null, 2),
    );
  if (current.task?.status !== "complete")
    throw Error(
      current.cards.map((item) => item.reason).join(" / ") ||
        current.task?.phase ||
        current.notice?.message,
    );
  console.log(
    "Done",
    current.task.tokens,
    current.cards.map((card) => [card.name, card.stage, card.reason]),
  );
  return current;
}
export async function drag(s, name, from = 1, to = 2, folder) {
  await s.app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].focus(),
  );
  const { target, result } = testHost[name];
  const page = await guest(s);
  await page.locator(target).waitFor();
  const a = await point(s, target + " button:nth-child(" + from + ")");
  const b = await point(s, target + " button:nth-child(" + to + ")");
  const index = () =>
    page
      .locator(target + " button")
      .evaluateAll(
        (nodes) =>
          nodes.findIndex(
            (node) => node.getAttribute("aria-pressed") === "true",
          ) + 1,
      );
  const motion = await page.evaluate(() =>
    matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "reduce"
      : "no-preference",
  );
  const events = await page.evaluateHandle((selector) => {
    const group = document.querySelector(selector);
    const events = [];
    const controller = new AbortController();
    for (const type of [
      "pointerdown",
      "pointermove",
      "pointerup",
      "click",
      "pointercancel",
      "lostpointercapture",
      "gotpointercapture",
    ]) {
      group.addEventListener(
        type,
        (event) => {
          const nodes = [...group.querySelectorAll("button")];
          events.push({
            type,
            x: event.clientX,
            y: event.clientY,
            target: event.target.localName,
            over:
              nodes.findIndex((item) =>
                item.contains(
                  document.elementFromPoint(event.clientX, event.clientY),
                ),
              ) + 1,
          });
        },
        { capture: true, signal: controller.signal },
      );
    }
    return { events, controller };
  }, target);
  const before = await index();
  assert.equal(before, from);
  const beforeCount = await page.locator(result).count();
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 18 });
  await sleep(100);
  await page.mouse.up();
  await sleep(250);
  const after = await index(),
    afterCount = await page.locator(result).count();
  const trace = await events.evaluate((result) => {
    result.controller.abort();
    return result.events;
  });
  await events.dispose();
  if (folder)
    fs.writeFileSync(
      path.join(folder, "events-" + motion + "-" + from + "-" + to + ".json"),
      JSON.stringify(
        { from: a.bounds, to: b.bounds, scale: a.scale, before, after, trace },
        null,
        2,
      ),
    );
  if (after !== to)
    console.log(
      "pointer trace",
      trace.filter((item) => item.type !== "pointermove"),
    );
  assert.equal(after, to);
  if (name === "Fieldnotes") assert.notEqual(afterCount, beforeCount);
  if (name === "Moyag OS")
    assert.equal(
      await page.locator("input[type=password]").count(),
      to === 1 ? 1 : 0,
    );
  return {
    before,
    after,
    beforeCount,
    afterCount,
    keyboardConfirmation: false,
  };
}
