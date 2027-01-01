import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { session, hosts, sleep, clean } from "./session.mjs";
import { pick, measureLayout, guest } from "./native.mjs";
import { testHost, launch, waitForJob, drag, rubber } from "./source-flow.mjs";
import {
  snapshot,
  review,
  commitUndo,
  write,
  preserve,
  undo,
} from "./receipts.mjs";
import { film } from "./movie.mjs";
import {
  inventory,
  gates,
  verifyScanManifest,
  revisitScan,
  verifyRestoredScan,
  readOnly,
} from "./scan-check.mjs";
const phase6 = process.argv.includes("--scan");
const ordinal = Number(process.argv[2]);
const host = hosts[ordinal],
  name = host.id,
  config = testHost[name];
const runId = (phase6 ? "scan-" : "decision-") + ordinal + "-" + Date.now(),
  root = path.resolve(
    phase6 ? "reports/scan-2026-12-31" : "reports/decision-2026-12-31",
    runId,
  );
fs.mkdirSync(root, { recursive: true });
const baseline = snapshot(host);
assert(
  baseline.clean && baseline.entry === host.expected && baseline.trees === 1,
);
write(root, "before.json", baseline);
console.log(root, "baseline", baseline.digest);
const s = await session(runId, true),
  page = s.page;
const click = async (label) => s.button(label).click();
const kb = page.locator(".knowledge");
const see = async (word, id) => {
  const input = page.getByLabel("搜索设计知识");
  await input.fill(word);
  await kb.locator('[data-hit="' + id + '"]').click();
  await kb.locator('[data-entry="' + id + '"]').waitFor();
};
const shot = async (label) => {
  await sleep(260);
  await s.capture(root + "/" + label + ".png");
};
const step = (label) => console.log(new Date().toISOString(), label);
const term = "term/可中断过渡 Interruptible transition",
  recipe = "interaction-recipe/shared-hoverfill",
  rule = "principle/map-wxad-making-fluid-interfaces-3";
let stop;
try {
  await s.resize(1440, 876);
  if (process.argv.includes("--read-only")) {
    await readOnly(s, root, host);
    console.log("PASS scan-only", name);
  } else {
    await click("知识库");
    await kb
      .getByText(/本机 E5 · 384/)
      .first()
      .waitFor({ timeout: 55000 });
    await shot("home");
    await see("文字在跳", "pattern/book-baseline");
    await click("全部资料");
    await page.getByLabel("搜索设计知识").fill("远洋货轮燃油发动机维修手册");
    await kb.getByText("没有可靠匹配").waitFor();
    await shot("empty");
    await click("清除筛选");
    await see(
      "图片突然换了",
      "term/" +
        (await page.evaluate(
          async () =>
            (await window.workbench.start()).methods.find((m) =>
              m.title.startsWith("共享元素过渡"),
            ).title,
        )),
    );
    await click("半速回放");
    await page.waitForFunction(
      () => {
        const el = document.querySelector(".kb-scroll video");
        return el?.currentTime > 0 && el.playbackRate === 0.5;
      },
      null,
      { timeout: 10000 },
    );
    await shot("film");
    await click("全部资料");
    await click("清除关键词");
    await click("设计决策宪章 V2");
    await kb
      .locator('article[data-entry="docs/DESIGN_CONSTITUTION.md"]')
      .waitFor();
    await shot("constitution");
    await click("全部资料");
    await click("关闭知识库");
    step("mount");
    await s.mount(name);
    let current = await s.state();
    if (
      current.connection.phase !== "online" &&
      current.connection.phase !== "connecting" &&
      (await s.button("Codex 重连").isVisible())
    )
      await click("Codex 重连");
    await s.waitFor((v) => v.connection.phase === "online", 55000);
    if (phase6) await inventory(s, root, host);
    await pick(s, config.lock, 0.32, 0.44);
    await page.locator(".basis-link").click();
    await kb.locator("summary").filter({ hasText: "排除项与理由" }).click();
    const exclusion = await kb
      .locator('[data-option="' + rubber + '"]')
      .innerText();
    assert.match(exclusion, /单选/);
    await shot("exclusion");
    await click("关闭知识库");
    await click("锁定部件");
    await s.waitFor((v) => v.locks.length === 1);
    const child = await pick(
      s,
      config.target + " button:nth-child(2)",
      0.38,
      0.44,
      root + "/pick.png",
    );
    assert(child.parentGroups.some((row) => row.selector === config.selector));
    await page.locator(".selection .text-action").first().click();
    const selected = await s.waitFor(
      (v) => v.target?.selector === config.selector,
    );
    const t = selected.target;
    step(["selection", t.tag, t.groupKind, t.role, t.controls, t.pressed]);
    assert.equal(t.pressed, 1);
    await click("源码抽卡");
    if (phase6) await gates(s, root, host);
    await page.locator(".basis-link").click();
    await kb.getByText(/有选中标记/).waitFor();
    await shot("basis");
    await kb.locator('[data-option="' + recipe + '"]').click();
    await kb.locator('[data-entry="' + recipe + '"]').waitFor();
    await click("带入当前选区");
    await s.waitFor((v) => v.methods.includes(recipe));
    await shot("recipe");
    await kb.locator('[data-related="' + term + '"]').click();
    await click("带入当前选区");
    await s.waitFor((v) => v.methods.includes(term));
    await shot("term");
    await click("试用正例");
    let opened = await s.waitFor(
      (v) => v.demo || v.notice?.level === "error",
      68000,
    );
    if (!opened.demo) throw Error(opened.notice?.message);
    const demo = await guest(s);
    await demo.locator(".fn-lab .fn-row button").nth(1).click();
    await demo.locator(".fn-lab .fn-row button").nth(2).click();
    await demo
      .locator(".fn-lab output")
      .filter({ hasText: "第 3 页" })
      .waitFor();
    await shot("example");
    await click("对照反例");
    await s.waitFor((v) => v.demo?.endsWith("/compare"), 70000);
    await (await guest(s)).locator(".fn-lab").nth(1).waitFor();
    await shot("compare-example");
    await click("演示中 · 返回项目");
    await s.waitFor((v) => !v.demo);
    await kb.locator('[data-related="' + rule + '"]').click();
    await click("带入当前选区");
    await s.waitFor((v) => v.methods.includes(rule));
    await shot("rule");
    await click("全部资料");
    await see("弹性分段选择", rubber);
    await kb
      .getByText(/仅行为参考/)
      .first()
      .waitFor();
    await click("选为参考组件");
    await s.waitFor((v) => v.references.includes(rubber));
    await shot("access");
    await kb
      .locator('[data-related="registry/react-bits/rubber-segment"]')
      .click();
    await kb.getByText(/上游登记/).waitFor();
    await shot("registry");
    await click("全部资料");
    await see("共享滑块分段切换", "tabs/sliding-segmented");
    await click("选为参考组件");
    await s.waitFor((v) => v.references.length === 2);
    await click("全部资料");
    await click("清除关键词");
    await click("Skills");
    await kb.locator('[data-hit="skill/interaction-design"]').waitFor();
    await shot("skills");
    const skillIds = ordinal
      ? ["visual-critic", "design-loop", "interaction-design"]
      : ["art-direction", "design-review", "interaction-design"];
    for (const id of skillIds) {
      await kb.locator('[data-hit="skill/' + id + '"]').click();
      await click("用 Codex 分析选区");
      step("Codex · " + id);
      await kb
        .locator(".kb-answer,[role=alert]")
        .first()
        .waitFor({ timeout: 210000 });
      if (await kb.locator("[role=alert]").count())
        throw Error(await kb.locator("[role=alert]").first().innerText());
      await shot("skill-" + id);
      const turn = await kb.locator(".kb-answer").getAttribute("data-turn");
      assert.ok(turn);
      step(id + " · " + turn);
      write(root, "skill-" + id + ".json", {
        turn,
        text: await kb.locator(".kb-answer").innerText(),
      });
      if (id === "interaction-design") {
        await click("带入下一轮源码抽卡");
        await kb.getByText("已加入本组选区与参考").waitFor();
      } else await click("全部资料");
    }
    await kb.locator("footer button").last().click();
    await page.getByLabel("推理强度").selectOption("low");
    await page
      .getByPlaceholder("描述要改变的交互与需要保留的行为…")
      .fill(
        "给现有分段控件做真正的弹性拖选。拖动时提供可中断的轻量预览，松手直接调用原状态回调一次，拖后不需要确认。原本点击、键盘 Enter 和禁用状态都保留。减弱动态保留高对比静态选中态。保留容器高度和间距，文字黑白对比清楚。禁止增加依赖。",
      );
    await click("3 版");
    current = await s.state();
    write(root, "selection.json", {
      exclusion,
      controls: t.controls,
      pressed: t.pressed,
      methods: current.methods,
      refs: current.references,
      layout: await measureLayout(s),
    });
    await shot("selection");
    step("draw");
    await launch(s, 3);
    let generated = await waitForJob(s, root);
    const reasons = new Set();
    for (let retry = 1; retry <= 2 && generated.task.retryable; retry++) {
      const failures = generated.cards
        .filter((card) => card.stage !== "ready")
        .map((card) => card.reason);
      if (failures.some((reason) => reasons.has(reason))) break;
      failures.forEach((reason) => reasons.add(reason));
      const saved = path.join(root, "attempt-" + retry);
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
      generated = await waitForJob(s, root);
      assert.ok(
        ready.every((id) =>
          generated.cards.some(
            (card) => card.id === id && card.stage === "ready",
          ),
        ),
      );
    }

    preserve(root, generated);
    assert(generated.cards.length === 3 && generated.task.tokens > 0);
    const valid = generated.cards.filter((c) => c.stage === "ready");
    assert.equal(valid.length, 3);
    const audit = [];
    for (const c of valid) {
      const manifest = JSON.parse(fs.readFileSync(c.manifest));
      if (phase6) verifyScanManifest(manifest);
      const limited = manifest.sources.references.find((r) => r.id === rubber);
      const allowed = manifest.sources.references.find(
        (r) => r.id === "tabs/sliding-segmented",
      );
      assert.equal(limited.policy.access, "metadata-only");
      assert.equal(limited.sources.length, 0);
      assert(allowed.sources.length > 0);
      assert(
        manifest.decision.chosen.includes(recipe) &&
          manifest.decision.chosen.includes(term) &&
          manifest.decision.rules.includes(rule),
      );
      assert.equal(manifest.decision.skillRuns.length, 1);
      assert(manifest.decision.excluded.length);
      audit.push({
        name: c.name,
        version: c.versionId,
        thread: c.thread,
        restrictedFiles: limited.sources.length,
        permittedFiles: allowed.sources.length,
        digest: manifest.request.promptDigest,
      });
    }
    const choose = async (c) => {
      await page.locator('.deck [data-card="' + c.id + '"]').click();
      await s.waitFor((v) => v.current === c.id);
      await sleep(450);
    };
    const [a, b, c] = valid;
    await choose(a);
    await page.keyboard.press("ArrowRight");
    await s.waitFor((v) => v.current === b.id);
    await page.keyboard.press("ArrowLeft");
    await s.waitFor((v) => v.current === a.id);
    await click("并排比较");
    await s.waitFor((v) => v.compare);
    await page.getByLabel("左侧对照版本").selectOption(c.id);
    await s.waitFor((v) => v.compareId === c.id);
    const layout = await measureLayout(s);
    await shot("paired");
    await click("退出并排");
    await s.waitFor((v) => !v.compare);
    await choose(b);
    await click("留用");
    await s.waitFor((v) => v.kept === v.current);
    write(root, "comparison.json", {
      audit,
      layout,
      keys: ["A", "B", "A"],
      kept: b.versionId,
    });
    await shot("chosen");
    const initial = phase6
      ? JSON.parse(fs.readFileSync(root + "/project.json"))
      : null;
    if (initial) await revisitScan(s, root, initial, b.id);
    stop = await film(s, root);
    await click("Diff");
    await click("决策记录");
    await kb.getByText("实施与复核").waitFor();
    await shot("decision");
    await kb.locator("summary").filter({ hasText: "记录我的取舍" }).click();
    await page
      .getByLabel("决策理由")
      .fill(
        "验收选择深色方案继续验证静态选中提示，保留独立回调。测试结束后撤销。",
      );
    await kb.getByRole("button", { name: "采纳", exact: true }).click();
    await kb.getByText("设计取舍 · 采纳").waitFor();
    await shot("reason");
    await s.waitFor((v) =>
      v.studio.feedback.some(
        (row) =>
          row.version === b.versionId && row.enabled && row.kind === "采纳",
      ),
    );
    await click("返回差异");
    const verified = await review(s, root, host, true);
    const receipt = await commitUndo(s, host, root, baseline, verified);
    assert.equal(receipt.final.digest, baseline.digest);
    if (initial) await verifyRestoredScan(s, root, initial);
    await click("知识库");
    if (await kb.getByText("全部资料", { exact: true }).isVisible())
      await click("全部资料");
    await kb.locator("summary").filter({ hasText: "本页设计记录" }).click();
    await kb.locator('[data-decision="' + b.versionId + '"]').click();
    await kb.getByText("已撤销", { exact: true }).waitFor();
    await shot("restored-decision");
    const row = await page.evaluate(
      (id) => window.workbench.research({ op: "record", id }),
      b.versionId,
    );
    assert(
      row.events.some((e) => e.label.includes("verified")) &&
        row.events.some((e) => e.label.includes("blocked")),
    );
    assert.equal(
      row.events.filter((e) => e.detail.startsWith(receipt.transaction)).length,
      2,
    );
    write(root, "decision.json", row);
    fs.copyFileSync(
      "workbench/.local/desktop/" + runId + "/decisions/" + b.versionId + ".md",
      root + "/决策记录.md",
    );
    assert.deepEqual(s.errors, []);
    write(root, "result.json", {
      name,
      runId,
      baseline,
      transaction: receipt.transaction,
      checks: verified.checks.length,
      audit,
      errors: s.errors,
      skillIds,
    });
    step("PASS " + name);
  }
} catch (error) {
  console.log("failure", error.message);
  const v = await s.state().catch(() => null);
  if (v) {
    console.log(v.notice?.message, v.connection.phase, v.server, s.errors);
    write(root, "failure.json", {
      error: error.message,
      notice: v.notice?.message,
      errors: s.errors,
      task: v.task,
    });
  }
  await shot("failure").catch(() => {});
  throw error;
} finally {
  if (!clean(host)) await undo(s, host, root);
  try {
    if (stop) await stop();
  } finally {
    await s.close();
  }
  const after = snapshot(host);
  write(root, "after.json", after);
  assert.deepEqual(after, baseline);
}
