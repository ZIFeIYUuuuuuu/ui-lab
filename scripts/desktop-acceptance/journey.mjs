import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { session, hosts, sleep } from "./session.mjs";
import { guest, pick, point, measureLayout } from "./native.mjs";
import { snapshot, write, preserve, review } from "./receipts.mjs";
import { waitForJob, drag, testHost } from "./source-flow.mjs";
import { film } from "./movie.mjs";
const i = Number(process.argv[2]),
  mode = process.argv[3] || "first",
  profile = process.argv[4] || "journey" + i;
const reportRoot = profile.startsWith("scan-")
  ? "reports/scan-2026-12-31"
  : profile.startsWith("decision-")
    ? "reports/decision-2026-12-31"
    : "reports/journey-2026-12-28";
const host = hosts[i],
  name = host.id,
  config = testHost[name],
  folder =
    reportRoot +
    "/" +
    name.replaceAll(" ", "-") +
    "-" +
    mode +
    "-" +
    Date.now();
console.log(folder);
const dir = (k) => {
  fs.mkdirSync(folder + "/" + k, { recursive: true });
  return folder + "/" + k;
};
dir("evidence");
const baseline = snapshot(host);
const previous = fs
  .readdirSync(reportRoot)
  .sort()
  .flatMap((k) => {
    const f = reportRoot + "/" + k + "/report.json";
    if (!fs.existsSync(f)) return [];
    const r = JSON.parse(fs.readFileSync(f));
    return r.name === name && r.profile === profile ? [r] : [];
  });
const original = baseline.clean
  ? baseline
  : previous.findLast((r) => r.baseline.clean)?.baseline;
assert.ok(original && original.trees === 1 && baseline.trees === 1);
const result = { mode, profile, name, baseline, original };
const s = await session(profile, true);
const { page, button, state, waitFor } = s;
const press = (label) => button(label).click();
const board = async (fn, timeout) =>
  (await waitFor((v) => v.board && fn(v.board), timeout)).board;
const open = async () => {
  await press("评论");
  await board((r) => r.key);
  await sleep(400);
  const view = await guest(s);
  await view.locator(".sheet").waitFor({ timeout: 12000 });
  return view;
};
const close = async () => {
  await press("退出评论");
  await waitFor((v) => !v.board);
  await sleep(280);
};

const clean = (p) =>
  JSON.parse(JSON.stringify(p, (k, v) => (k === "shot" ? !!v : v)));
const capture = async (label) => {
  await sleep(240);
  await s.capture(folder + "/" + label + ".png");
};
const wait = async (test, time = 68000) => {
  const v = await waitFor((r) => test(r) || r.notice?.level === "error", time);
  if (v.notice?.level === "error") throw Error(v.notice.message);
  return v;
};
const run = async (action, key) => {
  const id = (await state()).task?.id;
  await action();
  await wait((v) => v.task && v.task.id !== id);
  const final = await waitForJob(s, dir(key));
  preserve(dir(key), final);
  await sleep(550);
  return final;
};
const uid = (v) => v.cards.find((c) => c.id === v.current)?.versionId;
async function restore(id, key = "restore") {
  await page.locator(".sidebar .tree-link").click();
  await page.locator('[data-version="' + id + '"]').click();
  const opened = await run(() => press("打开此版"), key);
  assert.equal(uid(opened), id);
  assert.equal(opened.task.tokens, 0);
  return opened;
}
const choose = async (id) => {
  await page.locator('.deck [data-card="' + id + '"]').click();
  await wait((s) => s.current === id);
  await sleep(500);
};
const check = (v, sel) =>
  v.locator(sel).evaluate((el) => {
    const css = getComputedStyle(el);
    return {
      font: css.fontSize,
      weight: css.fontWeight,
      color: css.color,
      layout: css.display,
      mark: el.getAttribute("data-uil-scope"),
      revision: css.getPropertyValue("--uil-source-revision").trim(),
    };
  });
const tabs = config.target + " button",
  small = i ? ".lg-header-caption" : ".catalog-count",
  major = i ? ".lg-card" : ".catalog-heading",
  other = i ? ".lg-intro p" : ".catalog-heading .intro";
const select = async (n, idx = -1) => {
  const pt = await point(s, tabs + ":nth-child(" + n + ")", 0.45, 0.45, idx);
  await pt.page.mouse.move(pt.x, pt.y);
  await pt.page.mouse.click(pt.x, pt.y);
  await sleep(700);
};
const scene = async (idx) =>
  (await guest(s, idx)).evaluate(
    (tabs) => ({
      width: innerWidth,
      selected:
        [...document.querySelectorAll(tabs)].findIndex(
          (e) => e.getAttribute("aria-pressed") === "true",
        ) + 1,
      rows: document.querySelectorAll(".knowledge-row").length,
      scroll: Math.round(scrollY),
    }),
    tabs,
  );
const group = async () => {
  const target = await pick(s, tabs + ":nth-child(2)", 0.38, 0.44);
  if (target.selector !== config.selector) {
    await page.locator(".selection .text-action").first().click();
    await wait((r) => r.target?.selector === config.selector);
  }
};
const coordinate = async (selector) =>
  (await guest(s))
    .locator(selector)
    .first()
    .evaluate((e) => {
      const a = e.getBoundingClientRect();
      return [
        (a.x + a.width * 0.4) / innerWidth,
        (a.y + a.height * 0.51) / innerHeight,
      ];
    });
const mark = async (view, xy, words) => {
  const b = await view.locator(".sheet").boundingBox();
  await view.mouse.click(b.x + b.width * xy[0], b.y + b.height * xy[1]);
  const input = view.getByLabel("原位评论");
  await input.fill(words);
  await view.getByRole("button", { name: "发送评论", exact: true }).click();
};
const online = async () => {
  for (let k = 0; k < 4; k++) {
    const st = await waitFor((v) => v.connection.phase !== "connecting", 92000);
    if (st.connection.phase === "online") return;
    if (k === 3) throw Error("Codex 连接失败");
    await press("Codex 重连");
    await sleep(750);
  }
};
let visitor, browser, record;
async function context() {
  const root = await guest(s);
  const link = i ? 'a[href="/privacy-policy"]' : ".knowledge-row h2 a";
  const route = await root
    .locator(link)
    .first()
    .evaluate((el) => el.pathname + el.hash);
  const current = await state();
  const id = uid(current);
  const pt = await point(s, link);
  await root.mouse.move(pt.x, pt.y);
  await root.mouse.click(pt.x, pt.y);
  await wait(
    (v) =>
      v.server === "ready" &&
      v.projects.find((p) => p.id === v.active)?.route === route,
  );
  await sleep(700);
  await open();
  const posts = await board((r) => !!r.key);
  await capture("child-comments");
  await close();
  await press("整页");
  const reached = await wait((v) => !!v.scope);
  result.context = {
    route,
    kind: reached.scope.kind,
    areas: reached.scope.enabled,
    edition: posts.key,
  };
  await capture("child-scope");
  console.log("child", result.context);
  await press("上一页");
  await wait(
    (v) =>
      v.server === "ready" &&
      v.projects.find((p) => p.id === v.active)?.route === host.route,
    98000,
  );
  await sleep(900);
  const back = await state();
  assert.equal(uid(back), id);
  if (id) assert.equal(back.cards.length, current.cards.length);
  await capture("back");
  console.log("restored", id);
}
async function identity() {
  const target = await pick(s, ".knowledge-row h2 a", 0.32, 0.45);
  const key = target.selector;
  const originalLink = await (
    await guest(s)
  )
    .locator(key)
    .evaluate((e) => e.hash);
  const pos = await coordinate(".knowledge-row h2 a");
  const layer = await open();
  let before = await state();
  await mark(
    layer,
    pos,
    "只复查这一条知识的标题层级，切换分类后不要指向新首项。",
  );
  const note = (
    await board((b) => b.posts.length > before.board.posts.length)
  ).posts.at(-1);
  await close();
  await select(3);
  const hidden = await waitFor((v) => !!v.unavailable, 5000);
  assert.equal(await (await guest(s)).locator(key).count(), 0);
  await capture("filtered");
  await open();
  await board((b) => b.missing.includes(note.id));
  await capture("missing");
  await close();
  await select(1);
  await waitFor((v) => !v.unavailable);
  assert.equal(
    await (await guest(s)).locator(key).evaluate((e) => e.hash),
    originalLink,
  );
  await open();
  await board((b) => !b.missing.includes(note.id));
  await capture("found");
  await close();
  result.identity = {
    key,
    originalLink,
    id: note.id,
    hidden: hidden.unavailable,
  };
  console.log(result.identity);
}
async function compare() {
  await select(2);
  await press("并排比较");
  await wait((v) => v.compare);
  await sleep(1700);
  result.compared = [await scene(0), await scene(1)];
  console.log("pair", result.compared, (await state()).align);
  assert.ok(result.compared.every((x) => x.selected === 2));
  await capture("paired");
  await select(1, 0);
  await sleep(900);
  result.reverse = [await scene(0), await scene(1)];
  assert.ok(result.reverse.every((x) => x.selected === 1));
  if (!i) {
    const left = await guest(s, 0);
    await left.mouse.move(150, 170);
    await left.mouse.wheel(0, 300);
    await sleep(950);
    result.scrolled = [await scene(0), await scene(1)];
    assert.ok(
      result.scrolled[0].scroll > 0 &&
        Math.abs(result.scrolled[0].scroll - result.scrolled[1].scroll) < 3,
    );
    await left.mouse.wheel(0, -1200);
    await sleep(900);
  }
  await press("退出并排");
  await wait((v) => !v.compare);
  await sleep(400);
}
async function three() {
  await press("整页");
  await wait((v) => v.scope?.kind === "page");
  await press("本地组合");
  await page.getByLabel("变化幅度").fill("85");
  await press("3 版");
  await capture("scope");
  let generated = await run(() => press("生成布局 3 版"), "choices");
  if (generated.task.retryable && generated.cards.some((c) => !c.versionId)) {
    await press("任务");
    generated = await run(
      () => page.getByRole("button", { name: /重试/ }).first().click(),
      "choices-retry",
    );
    await press("抽卡");
  }
  assert.equal(generated.cards.filter((c) => c.versionId).length, 3);
  const [a, b, c] = generated.cards;
  result.choices = generated.cards.map((c) => c.versionId);
  await choose(b.id);
  result.b = b.versionId;
  result.c = c.versionId;
  result.base = await check(await guest(s), major);
  assert.equal(result.base.layout, "grid");
  await capture("choice-B");
  await compare();
  await context();
  assert.equal(uid(await state()), b.versionId);
  await pick(s, config.lock, 0.33, 0.43);
  await press("锁定部件");
  await wait((v) => v.locks.length === 1);
  await group();
  await capture("selected");
}

async function fromFrame(words) {
  await page.locator(".studio-open").click();
  await page
    .locator(".studio-nav")
    .getByRole("button", { name: "逐帧", exact: true })
    .click();
  const prior = (await state()).studio.clip;
  await press("录制操作");
  await wait((r) => r.recording);
  await sleep(450);
  await select(2);
  await select(1);
  await press("结束采样");
  const data = (
    await wait(
      (v) => !v.recording && v.studio.clip && v.studio.clip !== prior,
      126000,
    )
  ).studio;
  const clip = data.clips.find((c) => c.id === data.clip);
  assert.equal(clip.target, config.selector);
  assert.ok(clip.frames.length >= 2);
  await page
    .getByLabel("定位参考帧")
    .fill(
      String(
        clip.frames.reduce(
          (m, v, j) => (v.change > clip.frames[m].change ? j : m),
          0,
        ),
      ),
    );
  await page.getByLabel("帧批注").fill(words);
  await press("标记此帧");
  await wait((r) => r.studio.clips.find((c) => c.id === clip.id).notes.length);
  await capture("frame");
  await press("加入本版走查");
  const st = await wait((v) =>
    v.board?.posts.some((p) => p.evidence?.clip === clip.id),
  );
  const row = st.board.posts.find((p) => p.evidence?.clip === clip.id);
  assert.ok(row.purpose === "交互");
  result.frame = {
    id: clip.id,
    note: row.id,
    frames: clip.frames.length,
    ticks: clip.trace.ticks,
    at: row.evidence.at,
    version: clip.version,
  };
  await sleep(440);
  await capture("linked");
  return row;
}
async function collaborate() {
  const row = await fromFrame(
    "把这一组做成真正的弹性拖选。按住已选项拖到第二项，松手直接切换并同步下方内容，保留原生点击和键盘，减弱动态保留选中态。",
  );
  const layer = await guest(s);
  await layer.locator(".sheet").waitFor();
  const under = await guest(s, -2);
  const coords = await Promise.all(
    [small, other].map((sel) =>
      under
        .locator(sel)
        .first()
        .evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return [
            (rect.left + rect.width * 0.33) / innerWidth,
            (rect.top + rect.height * 0.55) / innerHeight,
          ];
        }),
    ),
  );
  const initial = (await state()).board.posts.length;
  await mark(
    layer,
    coords[0],
    "将此处字号设为 18px，文字色 #18324a。保留原有文字和布局。",
  );
  const mine = (
    await board((b) => b.posts.length > initial && b.posts.at(-1).shot)
  ).posts.at(-1);
  console.log("comments", row.pin.target, mine.pin.target);
  assert.equal(row.pin.target, config.selector);
  assert.ok(mine.pin.target.includes(small));
  result.parent = (await state()).board.key;
  await page
    .getByLabel("验收动作 " + row.no)
    .fill("在已选项按下并拖至第二项松手，选中态与内容一起变化，无需按回车。");
  await page.getByLabel("验收动作 " + row.no).blur();
  await board((b) => b.posts.find((p) => p.id === row.id).expect);
  await press("邀请协作");
  await press("定格并复制评审链接");
  await board((b) => b.sharing);
  const link = await s.app.evaluate(async ({ clipboard }) => {
    const url = await clipboard.readText();
    if (!url.startsWith("http://127.0.0.1:")) throw Error("链接未就绪");
    return url;
  });
  browser = await chromium.launch({ headless: true, channel: "chrome" });
  visitor = await browser.newPage({ viewport: { width: 1140, height: 840 } });
  visitor.setDefaultTimeout(11000);
  await visitor.goto(link);
  await visitor.locator(".still").waitFor();
  await visitor.getByLabel("评审昵称").fill("交互复核");
  await board((b) => b.members.some((m) => m.name === "交互复核"));
  await visitor
    .getByRole("button", { name: "评论 " + mine.no, exact: true })
    .click();
  await visitor.getByLabel("原位回复").fill("同时设字重为 600。");
  await visitor.getByRole("button", { name: "发送回复" }).click();
  await board(
    (b) => b.posts.find((p) => p.id === mine.id).replies.length === 1,
  );
  await visitor.getByRole("button", { name: "关闭评论框" }).click();
  await mark(visitor, coords[1], "待讨论，暂不改此处的说明文字。");
  const more = await board((b) => b.posts.length === initial + 2);
  result.omitted = more.posts.at(-1).id;
  await capture("sharing");
  await visitor.screenshot({ path: folder + "/visitor.png" });
  await press("导出走查报告");
  const exported = await wait((v) => v.notice?.path?.endsWith(".md"));
  fs.copyFileSync(exported.notice.path, folder + "/walkthrough.md");
  await press("撤销邀请");
  await board((b) => !b.sharing);
  await browser.close();
  browser = undefined;
  await press("继续预览");
  await board((b) => !b.paused);
  await close();
  const cards = (await state()).cards;
  await choose(cards[2].id);
  await open();
  result.cKey = (await state()).board.key;
  assert.notEqual(result.cKey, result.parent);
  assert.ok(!(await state()).board.posts.some((p) => p.id === row.id));
  await capture("C-isolated");
  await close();
  await choose(cards[1].id);
  await open();
  const back = await board((b) => b.key === result.parent);
  assert.equal(back.posts.length, initial + 2);
  result.selected = [row.id, mine.id];
}
async function submit(ids) {
  const room = (await state()).board;
  for (const row of room.posts) {
    const want = ids.includes(row.id);
    if (room.selected.includes(row.id) !== want) {
      await page.getByLabel("选择评论 " + row.no).click();
      await board((b) => b.selected.includes(row.id) === want);
    }
  }
  await online();
  await press("交给 Codex 修改 · " + ids.length + " 条");
  await capture("brief");
  let gen;
  try {
    gen = await run(() => press("确认生成候选"), "batch");
  } catch (err) {
    const t = await state();
    if (!t.task?.retryable || t.task.status !== "error") throw err;
    console.log("returned", t.cards[0].reason, "retrying through app");
    const retry = page.getByRole("button", { name: /重试/ }).first();
    if (!(await retry.count())) await press("任务");
    gen = await run(() => retry.click(), "retry");
  }
  const manifest = JSON.parse(fs.readFileSync(gen.cards[0].manifest));
  assert.deepEqual(
    manifest.feedback.rows.map((p) => p.id).sort(),
    [...ids].sort(),
  );
  if (result.omitted)
    assert.ok(!JSON.stringify(manifest).includes(result.omitted));
  if (
    (profile.startsWith("decision-") || profile.startsWith("scan-")) &&
    mode !== "structure"
  ) {
    assert(
      manifest.decision?.permissions.some(
        (r) =>
          r.includes("tabs/rb-rubber-segment") && r.includes("metadata-only"),
      ),
    );
    assert(manifest.decision.guide?.hash);
  }
  assert.equal(manifest.feedback.parent, result.parent);
  assert.equal(manifest.parent, result.b);
  assert.equal(gen.pendingNotes, ids.length);
  assert.ok(gen.task.tokens > 0);
  result.candidate = uid(gen);
  result.tokens = gen.task.tokens;
  result.request = manifest.request;
  result.batch = manifest.feedback.id;
  const folderA = path.dirname(gen.cards[0].manifest);
  fs.copyFileSync(folderA + "/batch.json", folder + "/batch.json");
  await capture("generated");
  console.log("created", result.candidate, result.tokens);
  return gen;
}
async function approve() {
  await open();
  const room = await board((v) => v.batch?.length > 0);
  for (const p of room.posts.filter(
    (p) => room.batch.includes(p.id) && p.status !== "已解决",
  )) {
    await press("定位评论 " + p.no);
    await page
      .locator('[data-id="' + p.id + '"]')
      .getByRole("button", { name: "确认通过" })
      .click();
    const r = await wait(
      (v) => v.board?.posts.find((k) => k.id === p.id).status === "已解决",
    );
    console.log("reviewed", p.purpose, r.pendingNotes);
  }
  await wait((v) => !v.pendingNotes);
  result.approved = clean((await state()).board.posts);
  await capture("approved");
  await close();
}
async function checkMixed() {
  const live = await guest(s);
  result.style = await check(live, small);
  result.preserved = await check(live, major);
  assert.equal(result.style.font, "18px");
  assert.equal(result.style.weight, "600");
  assert.equal(result.style.color, "rgb(24, 50, 74)");
  assert.deepEqual(result.preserved, result.base);
  await press("审查差异");
  await wait((v) => v.review?.stage === "prepared");
  assert.equal(await button("逐条复查 · 2 条").count(), 1);
  await capture("gate");
  await press("抽卡");
  await sleep(500);
  result.drag = await drag(s, name, 1, 2, dir("evidence"));
  await capture("interactive");
  result.reversed = await drag(s, name, 2, 1, dir("evidence"));
  await approve();
  await press("留用");
  await wait((v) => v.current === v.kept);
}

const history = () =>
  previous.findLast((r) => r.ok && r.candidate && r.selected?.length === 2);
const validateStyle = async (info) => {
  const view = await guest(s);
  assert.deepEqual(await check(view, small), info.style);
  assert.deepEqual(await check(view, major), info.base);
};
const changedHashes = (files) =>
  files.map((v) => ({
    path: v.path,
    expected: v.after,
    actual: hashFile(v.path),
  }));
const hashFile = (f) =>
  fs.existsSync(path.join(host.dir, f))
    ? createHash("sha256")
        .update(fs.readFileSync(path.join(host.dir, f)))
        .digest("hex")
    : "absent";
async function keyboard() {
  const v = await guest(s);
  const active = () =>
    v
      .locator(tabs)
      .evaluateAll(
        (buttons) =>
          buttons.findIndex((n) => n.getAttribute("aria-pressed") === "true") +
          1,
      );
  assert.equal(await active(), 1);
  await v.locator(tabs).first().focus();
  await v.keyboard.press("End");
  await sleep(420);
  const count = await v.locator(tabs).count();
  const end = await active();
  await capture("key-end");
  assert.equal(end, count);
  await v.locator(tabs).last().focus();
  await v.keyboard.press("Home");
  await sleep(420);
  assert.equal(await active(), 1);
  return { end, home: 1, count };
}
async function commit(gen, negative) {
  const old = await state();
  const id = uid(gen);
  const verified = await review(s, dir("receipt"), host, negative);
  result.checks = verified.checks;
  result.files = verified.files.map(({ diff, ...rest }) => rest);
  assert.equal(verified.candidate, gen.current);
  const count = old.appliedCount + 1;
  await page.getByRole("button", { name: /^确认写回/ }).click();
  const v = await wait(
    (r) =>
      r.server === "ready" &&
      r.url !== old.url &&
      r.history.some((h) => h.canUndo),
    140000,
  );
  await sleep(1300);
  result.depth = (await state()).appliedCount;
  result.transaction = v.history.find((h) => h.canUndo).id;
  const fresh = await state();
  console.log(
    "wrote",
    result.transaction,
    fresh.appliedCount,
    fresh.appliedVersion,
    id,
  );
  assert.equal(fresh.appliedCount, count);
  assert.equal(fresh.appliedVersion, id);
  assert.equal(fresh.locks.length, 1);
  result.written = changedHashes(verified.files);
  assert.ok(result.written.every((row) => row.expected === row.actual));
  result.writtenVersion = id;
  await capture("written");
  await (await guest(s)).locator(config.target).waitFor();
  await validateStyle(history());
  result.appliedDrag = await drag(s, name, 1, 2, dir("written"));
  await capture("applied-drag");
  await drag(s, name, 2, 1, dir("written"));
  if (count === 2) result.appliedKeyboard = await keyboard();
  const receipt = path.join(
    "workbench/.local/desktop-transactions",
    fresh.active,
    result.transaction,
  );
  for (const f of ["written.json", "transaction.json", "source.diff"])
    fs.copyFileSync(path.join(receipt, f), folder + "/written/" + f);
  console.log("verified real host", result.appliedDrag, result.appliedKeyboard);
}
async function undo() {
  const prior = await state(),
    n = prior.appliedCount;
  const id = prior.history.find((h) => h.canUndo).id;
  await page
    .locator(".statusbar")
    .getByRole("button", { name: "撤销写回", exact: true })
    .click();
  const after = await wait(
    (v) =>
      v.server === "ready" && v.url !== prior.url && v.appliedCount === n - 1,
    120000,
  );
  await sleep(720);
  const saved = path.join(
    "workbench/.local/desktop-transactions",
    after.active,
    id,
  );
  const receipt = JSON.parse(
    fs.readFileSync(path.join(saved, "restored.json")),
  );
  assert.ok(
    receipt.files.every(
      (v) => v.before === v.actual && hashFile(v.path) === v.before,
    ),
  );
  write(folder, "rollback-" + n + ".json", receipt);
  await capture("undo-" + n);
  result.rollback ??= [];
  result.rollback.push({
    id,
    n,
    files: receipt.files.length,
    restored: after.appliedVersion,
  });
  console.log("rolled back", id, n - 1);
  return after;
}
async function roundOne() {
  const pass = history();
  assert.ok(pass);
  const selected = await restore(pass.candidate);
  result.origin = pass.candidate;
  result.approved = pass.approved;
  assert.equal(selected.pendingNotes, 0);
  await open();
  const b = await board((v) => v.batch?.length === 2);
  assert.ok(
    b.posts
      .filter((p) => b.batch.includes(p.id))
      .every((p) => p.status === "已解决"),
  );
  await capture("cold-approved");
  await close();
  await validateStyle(pass);
  await commit(selected, true);
}
async function further() {
  const old = history(),
    v = await state();
  assert.equal(v.appliedCount, 1);
  assert.equal(v.appliedVersion, old.candidate);
  assert.equal(v.locks.length, 1);
  result.b = old.candidate;
  result.base = old.base;
  result.style = old.style;
  await validateStyle(old);
  result.reopenedDrag = await drag(s, name, 1, 2, dir("reopened"));
  await capture("reopened-drag");
  await drag(s, name, 2, 1, dir("reopened"));
  await group();
  await capture("continue");
  const row = await fromFrame(
    "保留现有弹性拖选、点击、回调和当前浅色选中态。新增键盘首尾跳转。仅在选项组根容器加 onKeyDownCapture，子项获焦后按 End 直接调用原选择函数选最后一项，按 Home 回第一项，焦点同步移到目标按钮。禁用项跳过。",
  );
  result.parent = (await state()).board.key;
  result.selected = [row.id];
  const gen = await submit(result.selected);
  assert.equal(
    gen.versions.find((v) => v.id === uid(gen)).parent,
    old.candidate,
  );
  await capture("iteration");
  result.keys = await keyboard();
  result.drag = await drag(s, name, 1, 2, dir("evidence"));
  await drag(s, name, 2, 1, dir("evidence"));
  await approve();
  await validateStyle(old);
  await commit(gen, false);
}
async function finish() {
  const first = history(),
    one = previous.findLast((r) => r.mode === "apply" && r.transaction),
    two = previous.findLast((r) => r.mode === "iterate" && r.transaction);
  const v = await state();
  assert.equal(v.appliedCount, 2);
  assert.equal(v.appliedVersion, two.candidate);
  result.reopened = v.appliedVersion;
  await validateStyle(first);
  result.keys = await keyboard();
  result.drag = await drag(s, name, 1, 2, dir("evidence"));
  await capture("cold-final");
  await drag(s, name, 2, 1, dir("evidence"));
  await context();
  const back = await undo();
  assert.equal(back.appliedVersion, first.candidate);
  assert.ok(one.written.every((f) => f.expected === hashFile(f.path)));
  result.firstDrag = await drag(s, name, 1, 2, dir("first-version"));
  await drag(s, name, 2, 1, dir("first-version"));
  await undo();
  assert.deepEqual(snapshot(host), original);
  assert.equal(await (await guest(s)).locator("[data-uil-scope]").count(), 0);
}
try {
  await s.resize(1440, 900);
  await s.mount(name);
  await (await guest(s)).locator(config.target).waitFor();
  result.packaged = await s.app.evaluate(({ app }) => app.isPackaged);
  assert.ok(result.packaged);
  record = await film(s, folder);
  if (mode === "nav") {
    if (!i) await identity();
    await compare();
    await context();
  } else if (mode === "three") {
    await three();
  } else if (mode === "first") {
    await three();
    await collaborate();
    await submit(result.selected);
    await checkMixed();
  } else if (mode === "resume") {
    const row = previous.findLast((x) => x.selected?.length === 2 && x.b);
    for (const key of [
      "base",
      "b",
      "c",
      "choices",
      "parent",
      "frame",
      "omitted",
      "selected",
    ])
      result[key] = row[key];
    await restore(result.b);
    await pick(s, config.lock, 0.32, 0.44);
    if (!(await state()).locks.length) await press("锁定部件");
    await open();
    await submit(result.selected);
    await checkMixed();
  } else if (mode === "apply") await roundOne();
  else if (mode === "iterate") await further();
  else if (mode === "finish") await finish();
  else if (mode === "rollback") {
    while ((await state()).appliedCount) await undo();
    assert.deepEqual(snapshot(host), original);
  } else if (mode === "align") {
    const last = previous.findLast((v) => v.mode === "iterate" && v.ok);
    const one = previous.findLast((v) => v.mode === "apply" && v.ok);
    assert.ok(last && one && baseline.clean);
    const id = last.candidate;
    await page.locator(".sidebar .tree-link").click();
    await page.locator('[data-version="' + id + '"]').click();
    await capture("history");
    const restored = await run(() => press("对齐到当前基线"), "align");
    result.aligned = uid(restored);
    result.parent = id;
    const branch = restored.versions.find((v) => v.id === result.aligned);
    assert.equal(branch.parent, id);
    assert.equal(restored.task.tokens, 0);
    assert.equal(branch.files.length, one.files.length);
    await validateStyle(history());
    await capture("rebuilt");
    result.keys = await keyboard();
    result.drag = await drag(s, name, 1, 2, dir("evidence"));
    await capture("drag");
    const expected = new Map(
      [...one.written, ...last.written].map((v) => [v.path, v.expected]),
    );
    const saved = JSON.parse(
      fs.readFileSync(
        path.join(path.dirname(restored.cards[0].manifest), "changes.json"),
      ),
    );
    for (const [key, digest] of expected)
      assert.equal(saved.files[key], digest);
    result.verifiedFiles = expected.size;
    await press("留用");
    await wait((v) => v.kept === v.current);
    await page.locator(".sidebar .tree-link").click();
    await page.locator('[data-version="' + branch.id + '"]').click();
    await capture("tree");
    await press("返回设计");
    const proof = await review(s, dir("receipt"), host, false);
    result.checks = proof.checks;
    assert.equal(proof.files.length, one.files.length);
    console.log("realigned", result.aligned, result.keys, expected.size);
  } else if (mode === "structure") {
    const base = await guest(s);
    const originalStyle = await check(base, small);
    const pt = await coordinate(small);
    const layer = await open();
    const before = (await state()).board.posts.length;
    await mark(
      layer,
      pt,
      "调整这里的结构，在现有根元素内加一个 span 包裹原有内容，保留文字和原来的动态表达式。让这个子元素显示为行内块，字重 600，并在文字前留 4px 内边距。不要新增按钮或事件。",
    );
    const b = await board(
      (v) => v.posts.length > before && v.posts.at(-1).shot,
    );
    const post = b.posts.at(-1);
    assert.equal(post.purpose, "结构");
    assert.ok(post.pin.target.includes(small));
    result.parent = b.key;
    result.b = null;
    result.selected = [post.id];
    const generated = await submit(result.selected);
    const native = await guest(s);
    const verify = async () => {
      const node = native.locator(small + " > span");
      assert.equal(await node.count(), 1);
      return node.evaluate((el) => ({
        font: getComputedStyle(el).fontWeight,
        pad: getComputedStyle(el).paddingInlineStart,
        display: getComputedStyle(el).display,
      }));
    };
    result.inserted = await verify();
    assert.equal(result.inserted.font, "600");
    assert.equal(result.inserted.pad, "4px");
    assert.equal(await base.locator(small + " > span").count(), 0);
    result.before = originalStyle;
    result.after = await check(native, small);
    await capture("structure");
    await select(2);
    assert.equal((await scene()).selected, 2);
    await verify();
    await select(1);
    await approve();
    const summary = await review(s, dir("receipt"), host, false);
    assert.equal(summary.candidate, generated.current);
    result.checks = summary.checks;
    assert.ok(
      fs
        .readFileSync(folder + "/receipt/source.diff", "utf8")
        .includes("<span"),
    );
  } else throw Error("unknown mode");
  result.ok = true;
  console.log("PASS", mode, result.transaction || result.b || name);
} catch (e) {
  const latest = await state().catch(() => null);
  console.log(
    "failure",
    latest?.notice,
    latest?.task?.phase,
    latest?.current,
    latest?.target?.selector,
  );
  await capture("failure").catch(() => {});
  throw e;
} finally {
  try {
    await browser?.close();
    if (record) await record();
  } finally {
    await s.close();
    result.final = snapshot(host);
    result.errors = s.errors;
    write(folder, "report.json", result);
    assert.equal(result.final.trees, 1);
    assert.deepEqual(result.errors, []);
  }
}
