import { session, hosts, sleep } from "./session.mjs";
import { pick, point, guest } from "./native.mjs";
import { write, snapshot } from "./receipts.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const ordinal = Number(process.argv[2]),
  host = hosts[ordinal];
const dir = "reports/scan-2026-12-31/roles-" + ordinal + "-" + Date.now();
fs.mkdirSync(dir);
const s = await session("scan-roles-" + ordinal, true);
const report = { name: host.id, cases: [], errors: s.errors };
const click = (label) => s.button(label).click();
const snap = async (id) => {
  await sleep(270);
  await s.capture(dir + "/" + id + ".png");
};
const ask = () =>
  s.page.evaluate(() => window.workbench.research({ op: "scan" }));
const go = async (selector) => {
  const target = await point(s, selector, 0.48, 0.49);
  const href = await target.locator.evaluate((a) => a.pathname + a.hash);
  await target.page.mouse.click(target.x, target.y);
  await s.waitFor(
    (v) =>
      v.server === "ready" &&
      v.projects.find((p) => p.id === v.active)?.route === href,
    60000,
  );
  await sleep(750);
  return href;
};
const capture = async (key, expected) => {
  const a = (await ask()).selection;
  assert(a, "选区不存在");
  const role = a.meaning.family;
  if (["button", "toolbar", "method", "legal"].includes(key))
    assert(a.meaning.definition, "未识别实际调用位置 · " + key);
  const shared = a.matches.find((m) => m.id.endsWith("shared-hoverfill"));
  console.log(
    key,
    role,
    a.meaning.confidence,
    a.meaning.definition?.owner,
    a.observed.links,
    shared?.verdict,
  );
  write(dir, key + ".json", a);
  await s.page.locator(".basis-link").click();
  await s.page.locator("[data-semantic]").waitFor();
  await snap(key);
  await click("关闭知识库");
  report.cases.push({
    key,
    role,
    expected,
    source: a.meaning.definition,
    scope: a.meaning.routes,
    repeated: a.meaning.repeated,
    tokens: a.meaning.tokens,
    verdict: shared.verdict,
  });
  assert.equal(role, expected);
  assert.notEqual(shared.verdict, "通过");
  return a;
};
const forbid = async (id) => {
  await s.page.evaluate(
    (id) => window.workbench.send({ type: "method", id }),
    id,
  );
  const state = await s.waitFor((v) => v.notice?.level === "error");
  assert(!state.methods.includes(id));
  await s.page.evaluate(() => window.workbench.send({ type: "dismiss" }));
  return state.notice.message;
};
const parent = async (target, part) => {
  if (target.selector === part) return;
  const row = target.parentGroups.findIndex(
    (g) =>
      g.groupKind === part || g.selector === part || g.selector.includes(part),
  );
  if (row < 0)
    throw Error(
      "缺少目标父级 " + part + " " + JSON.stringify(target.parentGroups),
    );
  await s.page.locator(".selection .text-action").nth(row).click();
  await s.waitFor(
    (v) => v.target?.selector === target.parentGroups[row].selector,
  );
};
console.log(dir);
try {
  await s.resize(1440, 900);
  await s.mount(host.id);
  const scan = (await ask()).report;
  for (const family of ["对话框", "抽屉"]) {
    const examples = scan.definitions.filter((d) => d.family === family);
    assert(examples.length);
    write(dir, family + ".json", examples);
  }
  if (!ordinal) {
    const sel = ".catalog-list > article:first-child";
    const article = (await guest(s)).locator(sel).first();
    await article.scrollIntoViewIfNeeded();
    const coords = await article.evaluate((el) => {
      const r = el.getBoundingClientRect();
      for (const y of [0.04, 0.07, 0.96, 0.5, 0.25])
        for (const x of [0.92, 0.75, 0.6, 0.25, 0.02, 0.98]) {
          if (
            document.elementFromPoint(r.x + x * r.width, r.y + y * r.height) ===
            el
          )
            return [x, y];
        }
    });
    assert(coords);
    const card = await pick(s, sel, ...coords);
    console.log("card pick", card.tag, card.role, card.meaning?.family);
    const a = await capture("card", "卡片");
    assert(a.observed.links >= 2 && a.meaning.repeated);
    assert.equal(
      a.matches.find((m) => m.id.endsWith("card-to-dialog")).verdict,
      "不通过",
    );
    report.nested = await forbid("interaction-recipe/card-to-dialog");
    await parent(card, "catalog-list");
    const list = await capture("list", "列表");
    assert(list.observed.links > 1);
    report.route = await go(".knowledge-row h2 a");
    const view = await guest(s);
    const tools = ".source-section .stage-tools";
    await view
      .locator(tools + " > button")
      .first()
      .waitFor();
    const button = await pick(s, tools + " > button:first-child", 0.25, 0.42);
    await capture("button", "按钮");
    await parent(button, "tools");
    const bar = await capture("toolbar", "工具栏");
    assert(bar.observed.controls >= 2);
    report.rejection = await forbid("interaction-recipe/shared-hoverfill");
    assert(!(await s.state()).compatible.includes("tabs/rb-rubber-segment"));
  } else {
    await pick(s, ".lg-header-caption", 0.45, 0.53);
    const t = await capture("caption", "文本");
    assert(t.meaning.tokens.some((d) => d.token === "--lg-muted"));
    await pick(s, ".lg-methods > button:nth-of-type(2)", 0.4, 0.5);
    await capture("method", "按钮");
    report.rejection = await forbid("interaction-recipe/shared-hoverfill");
    const prior = await s.state();
    report.route = await go(".lg-privacy");
    assert.equal(report.route, "/privacy-policy");
    const after = await s.state();
    assert.notEqual(
      after.projects.find((p) => p.id === after.active).route,
      prior.projects.find((p) => p.id === prior.active).route,
    );
    await pick(s, "h1", 0.5, 0.52);
    const heading = await capture("legal", "文本");
    assert.equal(heading.meaning.route, "/privacy-policy");
  }
  await click("上一页");
  await s.waitFor(
    (v) =>
      v.server === "ready" &&
      v.projects.find((p) => p.id === v.active)?.route === host.route,
    60000,
  );
  await snap("back");
  report.ok = true;
  console.log("PASS", host.id);
} catch (e) {
  report.error = e.message;
  await snap("failure").catch(() => {});
  throw e;
} finally {
  await s.close();
  write(dir, "roles.json", report);
  assert.deepEqual(s.errors, []);
}
