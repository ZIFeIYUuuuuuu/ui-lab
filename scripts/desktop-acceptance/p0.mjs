import fs from "node:fs";
import assert from "node:assert/strict";
import { hosts, session, sleep } from "./session.mjs";
import { waitForJob, rubber, testHost } from "./source-flow.mjs";
import { guest, pick, measureLayout, chooseReference } from "./native.mjs";
import { snapshot, review, commitUndo, write, preserve } from "./receipts.mjs";
import { film } from "./movie.mjs";
const index = Number(process.argv[2]),
  host = hosts[index],
  name = host.id,
  config = testHost[name];
const root =
  "reports/p0-2026-12-23/" + name.replaceAll(" ", "-") + "-" + Date.now();
const dir = (key) => {
  fs.mkdirSync(root + "/" + key, { recursive: true });
  return root + "/" + key;
};
dir("source");
const baseline = snapshot(host);
assert.ok(baseline.clean && baseline.trees === 1);
const s = await session("continuous" + index);
let stop;
const run = async (title, step) => {
  const old = (await s.state()).task?.id;
  await s.button(title).click();
  const start = await s.waitFor(
    (v) => v.task?.id !== old || v.notice?.level === "error",
    45000,
  );
  if (start.task?.id === old) throw Error(start.notice?.message);
  const result = await waitForJob(s, dir(step));
  preserve(dir(step), result);
  return result;
};
try {
  console.log(root);
  write(
    root,
    "runtime.json",
    await s.app.evaluate(({ app }) => ({
      packaged: app.isPackaged,
      electron: process.versions.electron,
      platform: process.platform,
    })),
  );
  await s.resize(1440, 870);
  await s.mount(name);
  let generated;
  if (process.argv[3]) {
    stop = await film(s, root);
    generated = await run("重开留用版", "restored-source");
    const original = JSON.parse(
      fs.readFileSync(process.argv[3] + "/source/A/run.json"),
    );
    assert.equal(generated.cards[0].thread, original.threadId);
    assert.equal(generated.task.tokens, 0);
    write(root, "resume.json", {
      from: process.argv[3],
      thread: original.threadId,
    });
  } else {
    for (let i = 0; i < 3; i++) {
      const status = await s.waitFor(
        (v) => v.connection.phase !== "connecting",
        120000,
      );
      console.log("Codex", status.connection);
      if (status.connection.phase === "online") break;
      if (i === 2) throw Error("Codex unavailable");
      await s.button("Codex 重连").click();
      await sleep(600);
    }
    await pick(s, config.lock, 0.32, 0.44);
    await s.button("锁定部件").click();
    await s.waitFor((v) => v.locks.length === 1);
    stop = await film(s, root);
    await s.button("AI 诊断").click();
    const state = await s.waitFor(
      (v) =>
        (v.diagnosis && !v.diagnosis.running) || v.notice?.level === "error",
      220000,
    );
    const job = state.diagnosis;
    if (!job || job.error) throw Error(job?.error || state.notice?.message);
    console.log(
      "diagnosed",
      job.thread,
      job.tokens,
      job.rows.map((r) => r.selector),
    );
    write(root, "diagnosis.json", job);
    assert.ok(job.tokens && job.rows.length >= 2);
    await s.capture(root + "/diagnosis.png");
    await s.page.locator('[data-locate="' + config.selector + '"]').click();
    const picked = await s.waitFor(
      (v) => v.target?.selector === config.selector && v.methods.length,
    );
    const methods = await s.page.evaluate(
      async () => (await window.workbench.start()).methods,
    );
    assert.equal(methods.filter((m) => m.id.startsWith("term/")).length, 83);
    assert.equal(
      methods.filter((m) => m.id.startsWith("interaction-recipe/")).length,
      11,
    );
    assert.equal(methods.filter((m) => m.id === m.rule).length, 156);
    const term = methods.find((m) => m.title.startsWith("可中断过渡"));
    const search = s.page.getByLabel("搜索设计方法");
    await search.fill("可中断过渡");
    const box = s.page.locator('[data-method="' + term.id + '"]');
    if (await box.isChecked()) {
      await box.click();
      await s.waitFor((v) => !v.methods.includes(term.id));
      await box.waitFor({ state: "visible" });
    }
    await box.click();
    await s.waitFor((v) => v.methods.includes(term.id));
    await s.page.locator(".method summary").first().click();
    await s.capture(root + "/methods.png");
    await s.page.locator('[data-example="' + term.id + '"]').click();
    const opened = await s.waitFor(
      (v) => v.demo || v.notice?.level === "error",
      90000,
    );
    if (!opened.demo) throw Error(opened.notice?.message);
    const example = await guest(s);
    await example.locator("#root").waitFor();
    await sleep(1400);
    const exampleInfo = await example.evaluate(() => ({
      children: document.querySelector("#root")?.childElementCount,
      buttons: document.querySelectorAll("button").length,
      alert: !!document.querySelector("[role=alert]"),
    }));
    console.log("example", exampleInfo);
    assert.ok(
      exampleInfo.children && !exampleInfo.alert && exampleInfo.buttons > 0,
    );
    await example.locator(".fn-lab .fn-row button").nth(1).click();
    await example.locator(".fn-lab .fn-row button").nth(2).click();
    await example
      .locator(".fn-lab output")
      .filter({ hasText: "第 3 页" })
      .waitFor();
    exampleInfo.interruptedTo = 3;
    await s.capture(root + "/example.png");
    await s.button("正反对照").click();
    const compare = await s.waitFor(
      (v) => v.demo?.endsWith("/compare") || v.notice?.level === "error",
      90000,
    );
    if (!compare.demo?.endsWith("/compare"))
      throw Error(compare.notice?.message);
    const pair = await guest(s);
    await pair.locator(".fn-lab").nth(1).waitFor();
    await s.capture(root + "/pair.png");
    await s.button("演示中 · 返回项目").click();
    await s.waitFor((v) => !v.demo);
    await search.fill("操作的视觉层级");
    const rule = s.page.locator('[data-method="principle/action-hierarchy"]');
    if (!(await rule.isChecked())) await rule.click();
    await s.waitFor((v) => v.methods.includes("principle/action-hierarchy"));
    await search.fill("");
    for (const ref of picked.references.filter((v) => v !== rubber)) {
      await s.button("组件").click();
      await s.page.getByLabel("搜索组件").fill(ref);
      await s.page.locator('[data-reference="' + ref + '"]').click();
      await s.waitFor((v) => !v.references.includes(ref));
      await s.button("抽卡").click();
    }
    await chooseReference(s, rubber);
    const selection = await s.state();
    write(root, "selection.json", {
      initial: picked.methods,
      selected: selection.methods,
      refs: selection.references,
      advice: selection.advice,
      exampleInfo,
      layout: await measureLayout(s),
    });
    await s.page.getByLabel("推理强度").selectOption("low");
    await s.page
      .locator("textarea")
      .fill(
        "将互斥按钮组改为弹性拖选，按下已选项后拖至另一个选项，松手直接调用对应原回调，保留点击、键盘和取消。不要改变原文案与容器尺寸。减弱动态保留高对比选中面。请使用 CSS transition 过渡。",
      );
    await s.button("1 版").click();
    generated = await run("生成 1 版", "source");
    const manifest = JSON.parse(fs.readFileSync(generated.cards[0].manifest));
    assert.deepEqual(manifest.sources.methods, selection.methods);
    assert.ok(manifest.sources.rules.some((r) => r.id === term.rule));
  }
  await s.capture(root + "/generated.png");
  const panel = s.page.locator(".parameters");
  await panel.locator("summary").click();
  const styles = async () =>
    (await guest(s))
      .locator(config.target)
      .evaluate((el) => [
        getComputedStyle(el).borderTopLeftRadius,
        getComputedStyle(el.querySelector("button")).transitionDuration,
      ]);
  const initial = await styles();
  const slide = async (label, value) => {
    const range = panel.getByRole("slider", { name: label, exact: true });
    await range.fill(String(value));
    await sleep(400);
  };
  await slide("圆角", 22);
  assert.equal((await styles())[0], "22px");
  await s.button("重置参数").click();
  await s.waitFor((v) => !Object.keys(v.adjustments).length);
  await sleep(420);
  assert.deepEqual(await styles(), initial);
  if (!(await panel.locator("fieldset").isVisible()))
    await panel.locator("summary").click();
  await slide("圆角", 19);
  await slide("过渡时长", 270);
  await panel.getByLabel("缓动").selectOption("spring");
  await sleep(400);
  await slide("刚度", 310);
  await slide("阻尼", 18);
  await slide("质量", 1.3);
  const curve = async () =>
    (await guest(s))
      .locator(config.target)
      .evaluate(
        (el) =>
          getComputedStyle(el.querySelector("button")).transitionTimingFunction,
      );
  const timing = await curve();
  assert.match(timing, /^linear\(/);
  const preview = await styles();
  console.log({ initial, preview });
  assert.deepEqual(preview, ["19px", "0.27s"]);
  await s.capture(root + "/preview.png");
  const saved = await run("保存为候选", "adjust");
  assert.equal(saved.task.tokens, 0);
  assert.equal(saved.steps.length, 2);
  assert.deepEqual(await styles(), preview);
  assert.equal(await curve(), timing);
  await s.button("普通动态").click();
  await s.waitFor((v) => v.motion === "reduce");
  await sleep(450);
  const reduced = await styles();
  assert.deepEqual(reduced, ["19px", "0s"]);
  await s.button("减弱动态").click();
  await s.waitFor((v) => v.motion === "no-preference");
  await s.button("留用").click();
  await s.waitFor((v) => v.kept === v.current);
  write(root, "parameters.json", {
    initial,
    preview,
    reduced,
    timing,
    steps: saved.steps,
    sourceThread: generated.cards[0].thread,
    adjustTokens: saved.task.tokens,
  });
  const verified = await review(s, root, host, true);
  const hashes = await commitUndo(
    s,
    host,
    root,
    baseline,
    verified,
    async () => {
      const applied = await styles();
      assert.deepEqual(applied, preview);
      assert.equal(await curve(), timing);
      return { applied, timing };
    },
  );
  console.log("PASS", name, hashes.transaction);
} catch (e) {
  console.log((await s.state()).notice);
  await s.capture(root + "/failure.png");
  throw e;
} finally {
  try {
    if (stop) await stop();
  } finally {
    await s.close();
  }
}
