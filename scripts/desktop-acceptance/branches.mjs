import fs from "node:fs";

import assert from "node:assert/strict";
import { session, hosts, sleep } from "./session.mjs";
import { guest, pick, measureLayout } from "./native.mjs";
import { snapshot, write, preserve, review, commitUndo } from "./receipts.mjs";
import { waitForJob, drag, configure } from "./source-flow.mjs";
import { film } from "./movie.mjs";
const i = Number(process.argv[2]),
  mode = process.argv[3] || "scan",
  profile = process.argv[4] || "branches" + i;
const host = hosts[i],
  name = host.id;
const root =
  "reports/branches-2026-12-27/" + name.replaceAll(" ", "-") + "-" + Date.now();
const folder = (k) => {
  fs.mkdirSync(root + "/" + k, { recursive: true });
  return root + "/" + k;
};
folder("page");
console.log("root", root);
const baseline = snapshot(host);
assert.ok(baseline.clean && baseline.trees === 1);
const s = await session(profile),
  { button, page, state, waitFor } = s;
const press = (label) => button(label).click(),
  capture = (tag) => s.capture(root + "/" + tag + ".png");
const report = { name, mode, baseline, errors: s.errors };
let stop;
const clickCard = async (n) => {
  const card = (await state()).cards[n];
  await page.locator('[data-card="' + card.id + '"]').click();
  await waitFor((v) => v.current === card.id);
  await sleep(450);
};
const run = async (action, key) => {
  const before = (await state()).task?.id;
  await action();
  const started = await waitFor(
    (v) => v.task?.id !== before || v.notice?.level === "error",
    60000,
  );
  if (started.task?.id === before) throw Error(started.notice?.message);
  const final = await waitForJob(s, folder(key));
  preserve(folder(key), final);
  await sleep(300);
  return final;
};
const design = async (label, kind) => {
  await press(label);
  const scope = await waitFor(
    (v) => v.scope?.kind === kind || v.notice?.level === "error",
    60000,
  );
  if (!scope.scope) throw Error(scope.notice?.message);
  console.log(
    kind,
    scope.scope.zones.map((z) => [z.selector, z.kind, z.split]),
  );
  write(root, kind + ".json", scope.scope);
  return scope.scope;
};
const draw = async (amount, n, key, ai = false) => {
  if (ai) {
    await press("Codex 创作");
    await page
      .getByLabel("布局意图")
      .fill(
        "建立清晰的页面信息层次，偏冷色纸白背景、深墨字，重点清晰。允许的主要容器请用左右分栏，保留原交互和阅读顺序。",
      );
  } else await press("本地组合");
  await page.getByLabel("变化幅度").fill(String(amount));
  await press(n + " 版");
  await capture(key + "-setup");
  return run(() => press("生成布局 " + n + " 版"), key);
};
const major = i ? "section.lg-card" : "header.catalog-heading",
  small = i ? "header.lg-header" : "p.catalog-count",
  side = i ? "footer.lg-footer" : "#knowledge-navigation",
  group = i ? "div.lg-methods" : "div.filter-tabs";
const uid = (v) => v.cards.find((c) => c.id === v.current)?.versionId;
const getStyle = async (selector) =>
  (await guest(s)).locator(selector).evaluate((el) => {
    const c = getComputedStyle(el);
    return {
      scope: el.getAttribute("data-uil-scope"),
      signature: c.getPropertyValue("--uil-source-revision").trim(),
      display: c.display,
      columns: c.gridTemplateColumns,
      color: c.color,
      paper: c.backgroundColor,
      radius: c.borderTopLeftRadius,
      shadow: c.boxShadow,
      pad: c.paddingInlineStart,
      gap: c.columnGap,
      font: c.fontSize,
      width: Math.round(el.getBoundingClientRect().width),
    };
  });
const node = async (id) => page.locator('[data-version="' + id + '"]').click();
const tree = async () => {
  await page.locator(".sidebar .tree-link").click();
  await sleep(530);
};
const star = async (id) => {
  const row = page
    .locator(".branch")
    .filter({ has: page.locator('[data-version="' + id + '"]') });
  if (
    (await row.locator(".icon-button").getAttribute("aria-pressed")) !== "true"
  )
    await row.locator(".icon-button").click();
  await waitFor((v) => v.versions.find((n) => n.id === id)?.star);
};
async function reopen(id, key) {
  await tree();
  await node(id);
  const opened = await run(() => press("打开此版"), key);
  assert.equal(uid(opened), id);
  assert.equal(opened.task.tokens, 0);
  return opened;
}
async function frame(selector) {
  const hostPage = await guest(s);
  await hostPage.locator(selector).scrollIntoViewIfNeeded();
  const b = await hostPage.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return [
      Math.max(0.002, r.left / innerWidth - 0.01),
      Math.max(0.002, r.top / innerHeight - 0.006),
      Math.min(0.998, r.right / innerWidth + 0.01),
      Math.min(0.998, r.bottom / innerHeight + 0.006),
    ];
  });
  await press("框选区域");
  await waitFor((v) => v.framing);
  const layer = await guest(s);
  const rect = await layer.locator(".area-select").boundingBox();
  await layer.mouse.move(rect.width * b[0], rect.height * b[1]);
  await layer.mouse.down();
  await layer.mouse.move(rect.width * b[2], rect.height * b[3], { steps: 12 });
  await capture("framing");
  await layer.mouse.up();
  const v = await waitFor(
    (v) =>
      !v.framing && (v.scope?.kind === "region" || v.notice?.level === "error"),
    45000,
  );
  if (!v.scope) throw Error(v.notice?.message);
  assert.equal(v.scope.kind, "region");
  console.log("region", v.scope.enabled);
  assert.ok(v.scope.enabled.includes(selector));
  for (const other of v.scope.enabled.filter((k) => k !== selector)) {
    await page.locator('[data-zone="' + other + '"]').click();
    await waitFor((r) => !r.scope.enabled.includes(other));
  }
}
const ensureOnline = async () => {
  for (let tries = 0; tries < 3; tries++) {
    const v = await waitFor((r) => r.connection.phase !== "connecting", 96000);
    if (v.connection.phase === "online") return;
    if (tries === 2) throw Error("Codex unavailable");
    await press("Codex 重连");
    await sleep(550);
  }
};
const describe = (s) =>
  s.versions.map(({ thumbnail, ...rest }) => ({
    ...rest,
    thumbnailBytes: thumbnail?.length,
  }));
try {
  await s.resize(1440, 900);
  if (mode === "interaction")
    await configure(s, name, 1, undefined, folder("rubber"));
  else await s.mount(name);
  report.runtime = await s.app.evaluate(({ app }) => ({
    packaged: app.isPackaged,
    electron: process.versions.electron,
  }));
  if (mode === "interaction") {
    const created = await run(() => press("生成 1 版"), "rubber");
    report.interaction = created.cards[0].versionId;
    assert.ok(
      created.versions
        .find((n) => n.id === report.interaction)
        .parts.some((p) => p.kind === "interaction"),
    );
    report.drag = await drag(s, name);
    await capture("working");
    await tree();
    await capture("tree");
    console.log("PASS interactive branch", report.interaction);
  } else if (mode === "blend") {
    const versions = (await state()).versions;
    const base = versions.findLast(
      (v) => v.star && v.scope === "page" && v.name === "分栏基线 · " + name,
    );
    const ai = versions.findLast(
      (v) => v.scope === "page" && v.engine === "codex",
    );
    const interaction = versions.findLast(
      (v) =>
        v.engine === "codex" &&
        v.scope === "component" &&
        v.parts.some((p) => p.kind === "interaction"),
    );
    assert.ok(base && ai && interaction);
    const from = async (v, selector) => {
      await node(v.id);
      await page.locator('[data-part="' + selector + '"]').click();
    };
    await tree();
    await from(base, major);
    await from(base, side);
    await from(ai, side);
    await from(interaction, group);
    assert.equal(await page.locator(".mix-cart button").count(), 3);
    await capture("overridden");
    const rootMix = await run(() => press("组合 3 个部件"), "root-mix");
    const first = rootMix.versions.find((v) => v.id === uid(rootMix));
    assert.equal(first.parent, null);
    assert.equal(first.parts.length, 3);
    assert.equal(rootMix.task.tokens, 0);
    for (const [v, selector] of [
      [base, major],
      [ai, side],
      [interaction, group],
    ]) {
      const part = first.parts.find((p) => p.selector === selector);
      assert.equal(part.from, v.id);
      assert.equal(part.revision, (await getStyle(selector)).signature);
    }
    assert.equal(
      (await getStyle(i ? "main.lg-main" : "section.catalog-list")).scope,
      null,
    );
    report.assembled = first.id;
    report.sources = first.parts;
    report.original = await getStyle(group);
    await capture("only-three");
    await tree();
    await from(base, group);
    const blend = await run(() => press("组合 1 个部件"), "restyle");
    const child = blend.versions.find((v) => v.id === uid(blend));
    assert.equal(child.parent, first.id);
    assert.equal(blend.task.tokens, 0);
    report.styled = child.id;
    report.group = child.parts.find((p) => p.selector === group);
    assert.equal(report.group.kind, "interaction");
    assert.equal(report.group.from, base.id);
    report.finalStyle = await getStyle(group);
    assert.equal(report.finalStyle.scope, report.original.scope);
    assert.notEqual(report.finalStyle.signature, report.original.signature);
    report.drag = await drag(s, name, 1, 2, folder("pointer"));
    await capture("styled");
    await tree();
    await node(child.id);
    await capture("lineage");
    const back = await run(
      () => page.locator(".tree-top .text-action").click(),
      "parent",
    );
    assert.equal(uid(back), first.id);
    assert.equal(back.task.tokens, 0);
    assert.deepEqual(await getStyle(group), report.original);
    report.restored = uid(back);
    console.log(
      "原版合入、同部件替换样式、保留真实拖选、返回父版通过",
      report.drag,
    );
  } else if (mode === "replay") {
    const v = (await state()).versions.findLast(
      (v) =>
        v.engine === "codex" &&
        v.scope === "component" &&
        v.parts.some((p) => p.kind === "interaction"),
    );
    assert.ok(v?.available && v.portable);
    report.interaction = v.id;
    const opened = await reopen(v.id, "rubber");
    report.drag = await drag(s, name, 1, 2, folder("pointer"));
    await capture("working");
    await tree();
    await node(v.id);
    await capture("tree");
    assert.equal(uid(opened), v.id);
    console.log("SAVED INTERACTION", report.interaction);
  } else if (mode === "mix" || mode === "mid" || mode === "restore") {
    const versions = (await state()).versions;
    const base = versions.findLast(
      (v) => v.star && v.scope === "page" && v.name === "分栏基线 · " + name,
    );
    assert.ok(base?.thumbnail && base.portable);
    const minor = versions.findLast(
      (v) => v.scope === "region" && v.parent === base.id && v.star,
    );
    const ai = versions.findLast(
      (v) => v.scope === "page" && v.engine === "codex",
    );
    const interaction = versions.findLast(
      (v) =>
        v.engine === "codex" &&
        v.scope === "component" &&
        v.parts.some((p) => p.kind === "interaction"),
    );
    const mixed = versions.findLast((v) => v.scope === "mix");
    assert.ok(minor && interaction && ai);
    const expected = [
      [ai, side],
      [minor, small],
      [interaction, group],
    ];
    const verifyParts = async (combined) => {
      assert.equal(combined.scope, "mix");
      assert.equal(combined.parent, base.id);
      const parts = {};
      for (const [version, selector] of [...expected, [base, major]]) {
        const prev = version.parts.find((p) => p.selector === selector),
          part = combined.parts.find((p) => p.selector === selector);
        assert.equal(part.revision, prev.revision);
        assert.equal(part.from, prev.from);
        assert.equal(part.kind, prev.kind);
        const computed = await getStyle(selector);
        assert.equal(computed.signature, part.revision);
        parts[selector] = {
          revision: part.revision,
          from: part.from,
          kind: part.kind,
          computed,
        };
      }
      return parts;
    };
    if (mode === "restore") {
      assert.ok(mixed);
      await reopen(mixed.id, "reloaded");
      report.layers = await verifyParts(mixed);
      report.drag = await drag(s, name, 1, 2, folder("pointer"));
      await capture("interactive");
      await press("普通动态");
      await waitFor((v) => v.motion === "reduce");
      await sleep(450);
      report.reduce = await drag(s, name, 2, 1, folder("pointer"));
      await capture("reduced");
      await tree();
      await node(mixed.id);
      await capture("tree");
      report.layout = {};
      for (const width of [1280, 1920]) {
        await s.resize(width, width === 1280 ? 800 : 1080);
        report.layout[width] = await measureLayout(s);
        await capture("tree-" + width);
      }
      report.history = describe(await state());
      console.log("RELOADED", mixed.id, report.drag);
    } else {
      await tree();
      await press("只看收藏");
      await page.getByLabel("搜索版本").fill("分栏基线");
      await node(base.id);
      await capture("search");
      await press("返回设计");
      const restored = await reopen(base.id, "restored");
      report.parent = uid(restored);
      assert.equal(restored.cards[0].name, base.name);
      const layout = await getStyle(major);
      assert.equal(layout.display, "grid");
      if (mode === "mid") {
        const part = await pick(
          s,
          i ? ".lg-header-caption" : ".catalog-count",
          0.35,
          0.42,
        );
        const zone = await design("部件布局", "component");
        assert.deepEqual(zone.enabled, [part.selector]);
        report.before = await getStyle(part.selector);
        const mid = await draw(55, 1, "mid");
        report.mid = uid(mid);
        const child = mid.versions.find((n) => n.id === report.mid);
        assert.equal(child.parent, base.id);
        assert.equal(child.scope, "component");
        assert.equal(child.amount, 55);
        report.after = await getStyle(part.selector);
        assert.notEqual(report.before.signature, report.after.signature);
        assert.equal(report.before.display, report.after.display);
        assert.deepEqual(await getStyle(major), layout);
        await capture("mid");
        await tree();
        await node(child.id);
        await capture("tree");
        report.history = describe(await state());
        console.log("MID", child.id, part.selector);
      } else {
        stop = await film(s, root);
        const lock = await pick(
          s,
          i ? ".lg-intro h1" : ".catalog-heading h1",
          0.32,
          0.44,
        );
        report.lock = lock.selector;
        await press("锁定部件");
        await waitFor((v) => v.locks.length === 1);
        await tree();
        for (const [version, selector] of expected) {
          await node(version.id);
          await page.locator('[data-part="' + selector + '"]').click();
        }
        assert.equal(await page.locator(".mix-cart button").count(), 3);
        await press("在底版定位 " + group);
        await sleep(150);
        assert.notEqual((await state()).notice?.level, "error");
        report.cart = await page.locator(".mix-cart").evaluate((el) => ({
          height: el.clientHeight,
          content: el.scrollHeight,
        }));
        assert.ok(report.cart.content <= report.cart.height + 1);
        await capture("cart");
        const merged = await run(() => press("组合 3 个部件"), "mix");
        report.mix = uid(merged);
        assert.equal(merged.task.tokens, 0);
        const v = merged.versions.find((n) => n.id === report.mix);
        report.layers = await verifyParts(v);
        assert.deepEqual(await getStyle(major), layout);
        await press("留用");
        await waitFor((v) => v.kept === v.current);
        await capture("merged");
        report.history = describe(await state());
        const verdict = await review(s, folder("receipt"), host, true);
        report.checks = verdict.checks;
        const tx = await commitUndo(
          s,
          host,
          folder("receipt"),
          baseline,
          verdict,
          async () => verifyParts(v),
        );
        report.transaction = tx.transaction;
        report.drag = tx.live;
        console.log("MIX UNDO", report.mix, report.transaction);
      }
    }
  } else if (mode === "ai") {
    await ensureOnline();
    await design("整页", "page");
    report.original = await getStyle(major);
    const p = await draw(86, 1, "ai", true);
    assert.ok(p.task.tokens > 0);
    report.ai = uid(p);
    report.applied = await getStyle(major);
    report.history = describe(p);
    await capture("ai-page");
    console.log("AI", report.ai, report.applied);
  } else if (mode === "local") {
    stop = await film(s, root);
    await design("整页", "page");
    report.original = await getStyle(major);
    await press("定位区域 " + major);
    await capture("zone-focus");
    assert.notEqual((await state()).notice?.level, "error");
    const generated = await draw(85, 3, "page");
    report.cards = generated.cards.map((c) => c.versionId);
    assert.ok(report.cards.every(Boolean));
    report.outcomes = [];
    for (let k = 0; k < 3; k++) {
      await clickCard(k);
      report.outcomes.push({
        major: await getStyle(major),
        side: await getStyle(side),
        collection: !i ? await getStyle("section.catalog-list") : undefined,
      });
      await capture("direction-" + k);
    }
    if (!i) {
      assert.equal(report.outcomes[0].collection.display, "grid");
      assert.equal(report.outcomes[0].collection.columns.split(" ").length, 2);
    }
    assert.equal(report.outcomes[0].major.display, "grid");
    assert.equal(report.outcomes[2].major.display, "flex");
    await clickCard(0);
    await press("并排比较");
    await waitFor((v) => v.compare);
    await page.getByLabel("左侧对照版本").selectOption(generated.cards[2].id);
    await waitFor((v) => v.compareId === generated.cards[2].id);
    report.pair = await measureLayout(s);
    await capture("paired");
    await press("退出并排");
    await waitFor((v) => !v.compare);
    const id = report.cards[0];
    await tree();
    await node(id);
    await star(id);
    await star(report.cards[1]);
    await page.getByLabel("版本名称").fill("分栏基线 · " + name);
    await press("改名");
    await waitFor(
      (v) => v.versions.find((n) => n.id === id)?.name === "分栏基线 · " + name,
    );
    await capture("favorites");
    await press("返回设计");
    await frame(small);
    const before = await getStyle(small),
      layout = await getStyle(major);
    const low = await draw(20, 1, "region");
    const child = uid(low);
    assert.equal(low.versions.find((v) => v.id === child).parent, id);
    report.region = {
      id: child,
      parent: id,
      before,
      after: await getStyle(small),
    };
    assert.notEqual(report.region.after.signature, before.signature);
    assert.equal(report.region.after.display, before.display);
    assert.equal(report.region.after.pad, before.pad);
    assert.deepEqual(await getStyle(major), layout);
    await capture("region");
    await page.getByLabel("变化幅度").fill("0");
    await capture("zero");
    const back = await run(() => press("回到起点"), "return");
    assert.equal(uid(back), id);
    assert.equal(back.task.tokens, 0);
    assert.deepEqual(await getStyle(small), before);
    report.zero = uid(back);
    await tree();
    await node(child);
    await star(child);
    await capture("tree");
    report.history = describe(await state());
    console.log("LOCAL PASS", report.cards, child);
  } else {
    const scope = await design("整页", "page");
    assert.ok(scope.enabled.length >= 2);
    const p = await draw(85, mode === "scan" ? 1 : 3, "page");
    report.cards = p.cards.map((c) => [c.name, c.stage, c.reason, c.versionId]);
    report.steps = p.steps;
    await capture("page-result");
    await tree();
    await capture("tree");
    console.log(
      "tree",
      p.versions.map((v) => [v.name, v.parts.length, v.portable]),
    );
  }
  assert.deepEqual(s.errors, []);
  report.ok = true;
} catch (e) {
  console.log("failed", (await state()).notice);
  await capture("failure").catch(() => {});
  throw e;
} finally {
  try {
    if (stop) await stop();
  } finally {
    await s.close();
    report.final = snapshot(host);
    write(root, "report.json", report);
    assert.deepEqual(report.final, baseline);
  }
}
