import path from "node:path";
import { film } from "./movie.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { hosts, session, sleep } from "./session.mjs";
import { configure, launch, waitForJob, drag } from "./source-flow.mjs";
import { guest, pick, measureLayout } from "./native.mjs";
import { snapshot, review, commitUndo, write, preserve } from "./receipts.mjs";
const index = Number(process.argv[2] || 0);
const host = hosts[index],
  name = host.id;
const root =
  "reports/continuous-2026-12-23/" +
  name.replaceAll(" ", "-") +
  "-" +
  Date.now();
const dir = (step) => {
  const folder = root + "/" + step;
  fs.mkdirSync(folder, { recursive: true });
  return folder;
};
const baseline = snapshot(host);
let stop;
const s = await session("continuous" + index);
const next = async (start, step) => {
  const old = (await s.state()).task?.id;
  await start();
  const current = await s.waitFor(
    (v) => v.task?.id !== old || v.notice?.level === "error",
    50000,
  );
  if (current.task?.id === old) throw Error(current.notice?.message);
  return waitForJob(s, dir(step));
};
try {
  console.log(name, root);
  fs.mkdirSync(root, { recursive: true });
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
  if (!process.argv[3]) {
    const folder = dir("first");
    const report = { sizes: [] };
    await configure(s, name, 3, undefined, folder);
    await launch(s, 3);
    let generated = await waitForJob(s, folder);
    stop = await film(s, root);
    const reasons = new Set();
    for (let retry = 1; retry <= 2 && generated.task.retryable; retry++) {
      const failures = generated.cards
        .filter((card) => card.stage !== "ready")
        .map((card) => card.reason);
      if (failures.some((reason) => reasons.has(reason))) break;
      failures.forEach((reason) => reasons.add(reason));
      const saved = path.join(folder, "attempt-" + retry);
      fs.mkdirSync(saved);
      preserve(saved, generated);
      write(saved, "draw.json", {
        task: generated.task,
        cards: generated.cards,
      });
      const first = generated.task.id;
      const ready = generated.cards
        .filter((card) => card.stage === "ready")
        .map((card) => card.id);
      await s.page
        .locator(".statusbar")
        .getByRole("button", { name: "重试" })
        .click();
      await s.waitFor(
        (state) => state.task?.id && state.task.id !== first,
        30000,
      );
      generated = await waitForJob(s, folder);
      assert.ok(
        ready.every((id) =>
          generated.cards.some(
            (card) => card.id === id && card.stage === "ready",
          ),
        ),
      );
    }
    preserve(folder, generated);

    assert.equal(generated.cards.length, 3);
    assert.equal(new Set(generated.cards.map((card) => card.thread)).size, 3);
    assert.ok(generated.cards.every((card) => card.stage === "ready"));
    assert.ok(generated.task.tokens > 0);
    const changes = ["A", "B", "C"].map((name) =>
      JSON.parse(fs.readFileSync(path.join(folder, name, "changes.json"))),
    );
    assert.equal(new Set(changes.map((row) => row.fingerprint)).size, 3);
    report.hmr = changes.map((row) => row.hmr);
    report.worktrees = snapshot(host);
    assert.equal(report.worktrees.trees, 4);
    assert.equal(report.worktrees.digest, baseline.digest);
    await s.capture(folder + "/three.png");
    const [a, b, c] = generated.cards;
    const choose = async (id) => {
      await s.page.locator('.deck [data-card="' + id + '"]').click();
      await s.waitFor((state) => state.current === id);
      await sleep(350);
    };
    await choose(a.id);
    await s.page.keyboard.press("ArrowRight");
    await s.waitFor((state) => state.current === b.id);
    await s.page.keyboard.press("ArrowLeft");
    await s.waitFor((state) => state.current === a.id);
    report.keyboard = ["A", "B", "A"];
    await s.button("并排比较").click();
    await s.waitFor((state) => state.compare);
    await s.page.getByLabel("左侧对照版本").selectOption(c.id);
    await s.waitFor((state) => state.compareId === c.id);
    report.sizes.push(await measureLayout(s));
    await s.capture(folder + "/paired.png");
    await s.button("退出并排").click();
    await s.waitFor((state) => !state.compare);
    await choose(b.id);
    write(root, "comparison.json", report);
    await s.button("留用").click();
    await s.waitFor((v) => v.kept === v.current);
  } else {
    await s.mount(name);
    await s.waitFor((v) => v.connection.phase === "online", 50000);
    await next(() => s.button("重开留用版").click(), "reopen");
  }
  const target =
    name === "Fieldnotes" ? ".catalog-count" : ".lg-header-caption";
  const depth = (await s.state()).steps.length;
  if (depth === 1) {
    console.log((await pick(s, target, 0.42, 0.46)).selector);
  }
  await s.button("样式微调").click();
  await s.page.getByLabel("推理强度").selectOption("low");
  for (let step = depth; step <= 2; step++) {
    await s.page
      .locator("textarea")
      .fill(
        step === 1
          ? "只把当前元素字号改为 18px，文字颜色改成 #18324a。其他属性保持原样。"
          : "保留刚才的字号和颜色，仅把字间距改成 2px。",
      );
    const state = await next(
      () => s.button("微调 1 版").click(),
      "step" + step,
    );
    assert.equal(state.steps.length, step + 1);
    const page = await guest(s);
    const computed = await page.locator(target).evaluate((el) => {
      const c = getComputedStyle(el);
      return [c.fontSize, c.color, c.letterSpacing];
    });
    console.log(computed, state.steps);
    write(root, "step" + step + ".json", {
      computed,
      steps: state.steps,
      layout: await measureLayout(s),
    });
    assert.equal(computed[0], "18px");
    assert.equal(computed[1], "rgb(24, 50, 74)");
    if (step === 2) assert.equal(computed[2], "2px");
    await s.button("留用").click();
    await s.waitFor((v) => v.kept === v.current);
  }
  assert.equal(await (await guest(s)).locator("[data-uil-scope]").count(), 2);
  await s.capture(root + "/cumulative.png");
  const verified = await review(s, root, host, true);
  await commitUndo(s, host, root, baseline, verified);
  console.log("PASS", name);
} catch (e) {
  console.log((await s.state()).notice);
  await s.capture(dir("failure") + "/screen.png");
  throw e;
} finally {
  try {
    if (stop) await stop();
  } finally {
    await s.close();
  }
}
