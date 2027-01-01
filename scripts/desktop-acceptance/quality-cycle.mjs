import { session, hosts, sleep } from "./session.mjs";
import { testHost, rubber } from "./source-flow.mjs";
import { point, pick, guest, measureLayout } from "./native.mjs";
import { write, snapshot } from "./receipts.mjs";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const i = Number(process.argv[2]),
  host = hosts[i];
assert(
  process.argv.includes("--authorized-public-pages") &&
    ["Fieldnotes", "Moyag OS"].includes(host.id) &&
    host.route === (i ? "/login" : "/"),
);
const profile = "quality-" + i + "-" + Date.now(),
  root = path.resolve("reports/quality-2026-12-31", profile);
fs.mkdirSync(root);
console.log(root);
const before = snapshot(host);
assert(before.clean && before.trees === 1 && before.entry === host.expected);
const s = await session(profile, true);
const { page } = s,
  pane = page.locator(".quality-pane");
const button = (name) => s.button(name),
  click = (name) => button(name).click();
const report = { profile, before, project: host.id, mcp: [], errors: s.errors };
const state = () =>
  page.evaluate(() => window.workbench.quality({ op: "status" }));
const shot = async (key) => {
  await sleep(350);
  await s.capture(root + "/" + key + ".png");
};
async function wait(test, limit = 60000) {
  const stop = Date.now() + limit;
  while (Date.now() < stop) {
    const v = await state();
    if (v.error) throw Error(v.error);
    if (await pane.locator("[role=alert]").count())
      throw Error(
        (await pane.locator("[role=alert]").first().innerText()).slice(0, 150),
      );
    if (test(v)) return v;
    await sleep(350);
  }
  throw Error("等待超时 " + (await state()).status);
}
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function switches(label) {
  const p = await guest(s);
  const cfg = testHost[host.id];
  const active = () =>
    p
      .locator(cfg.target + " button")
      .evaluateAll(
        (nodes) =>
          nodes.findIndex((n) => n.getAttribute("aria-pressed") === "true") + 1,
      );
  const steps = [];
  for (const n of [2, 1]) {
    const where = await point(s, cfg.target + " button:nth-child(" + n + ")");
    await p.mouse.click(where.x, where.y);
    await sleep(380);
    steps.push([
      await active(),
      await p.locator(i ? "input[type=password]" : cfg.result).count(),
    ]);
  }
  assert.deepEqual(
    steps.map((v) => v[0]),
    [2, 1],
  );
  assert.notEqual(steps[0][1], steps[1][1]);
  await p
    .locator(cfg.target + " button")
    .nth(1)
    .focus();
  await p.keyboard.press("Enter");
  await sleep(350);
  assert.equal(await active(), 2);
  await p
    .locator(cfg.target + " button")
    .first()
    .focus();
  await p.keyboard.press("Space");
  await sleep(340);
  assert.equal(await active(), 1);
  report[label] = { steps, keyboard: ["Enter", "Space"] };
}
try {
  await s.resize(1440, 904);
  await s.mount(host.id);
  await s.waitFor((v) => v.connection.phase === "online", 90000);
  await switches("beforeInteractions");
  await click("视觉评审");
  await pane
    .getByLabel("目标任务")
    .fill(
      i
        ? "改善登录方式的层级，保持清晰的隐私入口与焦点反馈。"
        : "改善设计目录中的列表节奏和分类筛选的层级，便于查阅文章。",
    );
  await pane
    .getByLabel("排版、颜色与密度")
    .fill(
      i
        ? "请弱化不必要的外层修饰，用品牌绿强化登录卡的主次层级。检查并整理方式切换组、标题与卡片的间距、页头标记和底部说明的层次。保留真实业务结构。"
        : "保留墨绿和暖白。强化页头与分类栏间的视觉分界，提高弱文字的可读性，缩短首屏无效留白，整理目录行距、左栏和工具栏的节奏。一次只调整一处确有影响的问题。",
    );
  await pane.getByLabel("最多修正轮数").selectOption("2");
  await pane
    .getByLabel("受众与场景")
    .fill(i ? "办公人员在桌面端选择登录方式" : "在桌面检索设计知识的读者");
  await pane
    .getByLabel("主视觉与层级")
    .fill(
      i
        ? "登录卡是首要内容，品牌与隐私入口保持次级。"
        : "标题定位页面，分类筛选与搜索协助行动，列表提供阅读节奏。",
    );
  await shot("brief");
  await click("保存简报");
  await wait((q) => q.status === "简报已保存");
  await click("采集基线");
  const captured = await wait(
    (q) => !q.busy && q.run?.rounds.length === 1,
    90000,
  );
  const run = captured.run,
    set = run.rounds[0];
  assert.equal(captured.tokens, 0);
  assert(
    !set.critique &&
      set.facts.length === 2 &&
      set.facts.every((f) => f.masked > 0),
  );
  await pane.locator(".proof-images img").first().waitFor();
  assert(await button("开始自动迭代").isDisabled());
  assert(await button("仅评审").isDisabled());
  assert(!(await pane.locator(".q-consent input").isChecked()));
  const evidence = path.join(
    "workbench/.local/desktop",
    profile,
    "quality",
    run.id,
  );
  for (const f of set.frames) {
    const bytes = fs.readFileSync(path.join(evidence, set.id, f.image));
    assert.equal(hash(bytes), f.hash);
    await pane.locator('[data-proof="' + f.id + '"]').click();
    await pane
      .locator(".proof-images img")
      .first()
      .evaluate((img) => img.decode());
  }
  await pane.locator('[data-proof="wide"]').click();
  await shot("baseline");
  fs.cpSync(evidence, root + "/evidence", { recursive: true });
  report.capture = {
    run: run.id,
    frames: set.frames.map((f) => f.id),
    facts: set.facts,
    initiallyBlocked: true,
  };
  console.log(
    "CAPTURE",
    report.capture.frames,
    set.facts.map((x) => [x.width, x.height, x.masked, x.overflow]),
  );
  report.layout = await measureLayout(s);

  assert.equal(run.brief.budget, 2);
  assert.equal(run.route, i ? "/login" : "/");
  assert(set.facts.every((f) => f.route === run.route));
  await pane.locator(".q-consent input").check();
  await click("开始自动迭代");
  let last = "";
  const complete = await wait((q) => {
    if (q.status !== last) {
      last = q.status;
      console.log(
        new Date().toISOString(),
        q.status,
        q.tokens,
        q.run?.rounds.length,
      );
      write(root, "progress.json", q.run);
    }
    return !q.busy && !!q.run?.end;
  }, 1200000);
  const result = complete.run;
  report.stop = result.stop;
  report.attempts = result.attempts;
  report.rounds = result.rounds.map((r) => ({
    id: r.id,
    version: r.version,
    critic: r.critique?.turn,
    thread: r.critique?.thread,
    issues: r.critique?.issues.length,
    verdict: r.critique?.verdict,
    progress: r.critique?.progress,
    generator: r.generation?.thread,
    checks: r.checks?.length,
  }));
  console.log("complete", report.rounds);
  fs.cpSync(evidence, root + "/evidence", { recursive: true });
  write(root, "run.json", result);
  assert(
    result.rounds.every(
      (r) => r.critique?.turn && r.critique.inputs.length >= 4,
    ),
  );
  for (const row of result.rounds) {
    for (const frame of row.frames)
      assert.equal(
        hash(fs.readFileSync(path.join(evidence, row.id, frame.image))),
        frame.hash,
      );
  }
  await pane.locator(".q-result").waitFor();
  await shot("verdict");
  if (result.rounds.length > 1) {
    await click("前后并排");
    await pane.locator(".proof-images img").nth(1).waitFor();
    await shot("pair");
  }
  await pane.locator(".q-result").scrollIntoViewIfNeeded();
  await shot("checks");
  await switches("afterInteractions");
  const live = await s.state();
  const selected =
    live.cards.find((c) => c.id === live.current)?.versionId ?? "original";
  const chosen = result.rounds.find(
    (r) => r.version === selected && r.critique?.issues.length,
  );
  if (chosen) {
    await pane
      .locator('[data-round="' + result.rounds.indexOf(chosen) + '"]')
      .click();
    await pane.getByLabel("选择发现 1", { exact: true }).check();
    await click("加入网页走查 · 1 条");
    const board = (await s.waitFor((v) => !!v.board, 24000)).board;
    const entry = board.posts.find((p) => p.author === "视觉评审");
    assert(entry && !board.selected.includes(entry.id));
    report.createdNote = {
      no: entry.no,
      selected: board.selected.length,
      target: entry.pin.target,
    };
    await shot("comment");
  }
  assert.deepEqual(s.errors, []);
  report.ok = true;
} catch (error) {
  console.log("failure", error.message.slice(0, 300));
  report.failure = error.message.slice(0, 460);
  const v = await state().catch(() => null);
  if (v?.run) {
    write(root, "partial.json", v.run);
    console.log(v.status, v.run.stop, v.error);
    const dir = path.join(
      "workbench/.local/desktop",
      profile,
      "quality",
      v.run.id,
    );
    if (fs.existsSync(dir))
      fs.cpSync(dir, root + "/evidence", { recursive: true });
  }
  if (v?.busy)
    await page
      .evaluate(() => window.workbench.quality({ op: "stop" }))
      .catch(() => {});
  await shot("failure").catch(() => {});
  throw error;
} finally {
  await s.close();
  report.final = snapshot(host);
  report.errors = s.errors;
  write(root, "result.json", report);
  assert.deepEqual(report.final, before);
}
