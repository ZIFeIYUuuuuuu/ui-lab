import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { session, hosts, sleep } from "./session.mjs";
import { point, guest, pick } from "./native.mjs";
import { testHost, waitForJob, drag, rubber } from "./source-flow.mjs";
import { snapshot, write, preserve, review } from "./receipts.mjs";
const profile = process.argv[2];
assert(/^(?:decision|scan)-[01]-\d+$/.test(profile));
const ordinal = Number(profile.split("-")[1]);
const host = hosts[ordinal],
  config = testHost[host.id];
const from = path.resolve(
  profile.startsWith("scan-")
    ? "reports/scan-2026-12-31"
    : "reports/decision-2026-12-31",
  profile,
);
const root = path.join(from, "restart-" + Date.now());
fs.mkdirSync(root);
const read = (name) => JSON.parse(fs.readFileSync(path.join(from, name)));
const baseline = snapshot(host),
  selected = read("comparison.json"),
  hashes = read("hashes.json");
assert.deepEqual(baseline, read("before.json"));
const s = await session(profile, true),
  { page, button } = s;
const report = { profile };
const press = async (name) => button(name).click();
const wait = async (fn, timeout = 50000) => {
  const v = await s.waitFor(
    (x) => fn(x) || x.notice?.level === "error",
    timeout,
  );
  if (v.notice?.level === "error") throw Error(v.notice.message);
  return v;
};
const save = async (key) => {
  await sleep(330);
  await s.capture(path.join(root, key + ".png"));
};
const generate = async (label, sub) => {
  const previous = (await s.state()).task?.id;
  await press(label);
  await wait((v) => v.task && v.task.id !== previous);
  const dir = path.join(root, sub);
  fs.mkdirSync(dir);
  const result = await waitForJob(s, dir);
  preserve(dir, result);
  const c = result.cards.find((x) => x.id === result.current);
  assert(c?.versionId && c.stage === "ready");
  return { c, result, manifest: JSON.parse(fs.readFileSync(c.manifest)) };
};
console.log(root);
try {
  await s.resize(1440, 890);
  await s.mount(host.id);
  await press("知识库");
  const kb = page.locator(".knowledge");
  await kb.getByRole("button", { name: "Skills", exact: true }).click();
  await kb.locator('[data-hit="skill/design-review"]').waitFor();
  await kb.locator("summary").filter({ hasText: "本页设计记录" }).click();
  await kb.locator('[data-decision="' + selected.kept + '"]').click();
  await kb.getByText("已撤销", { exact: true }).waitFor();
  await save("history");
  const row = await page.evaluate(
    (id) => window.workbench.research({ op: "record", id }),
    selected.kept,
  );
  assert(
    row.events.some((e) => e.label.includes("blocked")) &&
      row.events.some((e) => e.label.includes("verified")),
  );
  assert.equal(
    row.events.filter((e) => e.detail.startsWith(hashes.transaction)).length,
    2,
  );
  assert.equal(row.status, "采纳");
  write(root, "record.json", row);
  report.ledger = {
    id: row.id,
    events: row.events.map((e) => e.label),
    transaction: hashes.transaction,
  };
  console.log("reopened", report.ledger);
  await press("关闭知识库");
  if (process.argv.includes("--history-only")) {
    report.ok = true;
  } else {
    await wait((v) => v.connection.phase === "online");
    const opinion = (await s.state()).studio.feedback.find(
      (f) => f.version === selected.kept && f.kind === "采纳" && f.enabled,
    );
    assert(opinion);
    report.opinion = opinion.id;
    await press("AI 诊断");
    const diagnosis = (
      await wait((v) => v.diagnosis && !v.diagnosis.running, 245000)
    ).diagnosis;
    assert(
      !diagnosis.error &&
        diagnosis.tokens &&
        diagnosis.rows.some((r) => r.selector === config.selector),
      diagnosis.error,
    );
    if (profile.startsWith("scan-")) {
      const folder = "workbench/.local/desktop/" + profile + "/diagnoses";
      const receipt = fs
        .readdirSync(folder)
        .filter((f) => f.endsWith(".json"))
        .map((f) => JSON.parse(fs.readFileSync(path.join(folder, f))))
        .find((r) => r.thread === diagnosis.thread);
      assert(
        receipt?.scan &&
          receipt.semantics.some(
            (m) => m?.component === "分段选择" && m.definition,
          ),
      );
      write(root, "diagnosis-receipt.json", receipt);
    }
    write(root, "diagnosis.json", diagnosis);
    report.diagnosis = {
      thread: diagnosis.thread,
      tokens: diagnosis.tokens,
      count: diagnosis.rows.length,
    };
    await save("diagnosis");
    await page.locator('[data-locate="' + config.selector + '"]').click();
    await wait(
      (v) => v.target?.selector === config.selector && v.methods.length,
    );
    await page.locator(".studio-open").click();
    const panel = (label) =>
      page
        .locator(".studio-nav")
        .getByRole("button", { name: label, exact: true })
        .click();
    await panel("逐帧");
    const previous = (await s.state()).studio.clip;
    await press("录制操作");
    await wait((v) => v.recording);
    await sleep(420);
    const hostPage = await guest(s);
    for (const i of [2, 1, 2, 1]) {
      const { x, y } = await point(
        s,
        config.target + " button:nth-child(" + i + ")",
      );
      await hostPage.mouse.click(x, y);
      await sleep(240);
    }
    await press("结束采样");
    const study = (
      await wait(
        (v) =>
          v.studio.clip &&
          v.studio.clip !== previous &&
          !v.studio.busy &&
          !v.recording,
      )
    ).studio;
    const clip = study.clips.find((c) => c.id === study.clip);
    assert(
      clip.frames.length > 2 &&
        clip.trace.events.some((e) => e.kind === "pointerup"),
    );
    report.clip = {
      id: clip.id,
      frames: clip.frames.length,
      ticks: clip.trace.ticks,
    };
    await save("clip");
    await panel("参考");
    await press("补动效");
    await page
      .getByLabel("参考意图")
      .fill(
        "给现有分段选择做可反向的弹性拖选，松手直接调用现有选择回调，保留点击、键盘与减弱动态的静态高亮。按行为独立实现。",
      );
    await page
      .locator(".studio-pane .soft")
      .filter({ hasText: /分析/ })
      .click();
    const study2 = (
      await wait(
        (v) =>
          v.studio.clips.find((c) => c.id === clip.id)?.insight &&
          !v.studio.busy,
        220000,
      )
    ).studio;
    report.insight = study2.clips.find((c) => c.id === clip.id).insight;
    assert(report.insight.thread && report.insight.tokens > 0);
    await page.getByLabel("匹配组件").selectOption(rubber);
    await button("生成参考候选").scrollIntoViewIfNeeded();
    await save("study");
    const made = await generate("生成参考候选", "study");
    assert.equal(made.manifest.sources.references[0].sources.length, 0);
    assert.equal(
      made.manifest.sources.references[0].policy.access,
      "metadata-only",
    );
    assert(made.manifest.experience.includes(opinion.id));
    assert(
      made.manifest.study && made.manifest.decision.trigger === "参考创作",
    );
    report.generated = {
      thread: made.c.thread,
      tokens: made.result.task.tokens,
      version: made.c.versionId,
      files: made.manifest.sources.references[0].sources.length,
    };
    write(root, "study.json", report);
    await save("generated");
    if (await page.locator(".studio-pane").count()) await press("离开设计台");
    const other = ordinal ? ".lg-header-caption" : ".catalog-count";
    await pick(s, other, 0.42, 0.46);
    await press("样式微调");
    await page.getByLabel("推理强度").selectOption("low");
    await page
      .locator(".inspector textarea:visible")
      .first()
      .fill(
        "只把当前元素字号改为 18px，文字颜色改成 #18324a。其他属性保持原样。",
      );
    const tuned = await generate("微调 1 版", "tune");
    report.tune = {
      thread: tuned.c.thread,
      tokens: tuned.result.task.tokens,
      version: tuned.c.versionId,
      parent: tuned.manifest.parent,
      steps: tuned.result.steps,
    };
    assert.equal(tuned.manifest.parent, made.c.versionId);
    assert.equal(tuned.manifest.decision.trigger, "自然语言微调");
    const computed = await (
      await guest(s)
    )
      .locator(other)
      .first()
      .evaluate((el) => [
        getComputedStyle(el).fontSize,
        getComputedStyle(el).color,
      ]);
    assert.deepEqual(computed, ["18px", "rgb(24, 50, 74)"]);
    report.tune.computed = computed;
    await save("tuned");
    report.forward = await drag(s, host.id, 1, 2, root);
    report.reverse = await drag(s, host.id, 2, 1, root);
    if (!(await button("审查差异").isVisible())) await press("Diff");
    const verified = await review(s, root, host, false);
    report.checks = verified.checks;
    report.ok = true;
  }
  console.log("PASS", host.id);
} catch (error) {
  console.log("failure", error.message, (await s.state()).notice?.message);
  report.error = error.message;
  await save("failure").catch(() => {});
  throw error;
} finally {
  await s.close();
  report.final = snapshot(host);
  report.errors = s.errors;
  write(root, "result.json", report);
  assert.deepEqual(report.final, baseline);
  assert.deepEqual(s.errors, []);
}
