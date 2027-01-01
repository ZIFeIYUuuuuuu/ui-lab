import { guest, measureLayout } from "./native.mjs";
import { session, sleep } from "./session.mjs";
import { write } from "./receipts.mjs";
import assert from "node:assert/strict";
const folder = "reports/decision-2026-12-31",
  s = await session("decision-index");
try {
  await s.page.waitForSelector(".sidebar");
  const click = async (name) => s.button(name).click();
  await s.resize(1280, 800);
  await click("知识库");
  await s.page.getByLabel("搜索设计知识").fill("可中断过渡");
  await s.page
    .locator('[data-hit="term/可中断过渡 Interruptible transition"]')
    .click();
  await click("试用正例");
  const first = await s.waitFor(
    (v) => v.demo || v.notice?.level === "error",
    50000,
  );
  assert(!first.active && first.demo, first.notice?.message);
  const example = await guest(s);
  await example.locator(".fn-lab .fn-row button").nth(2).click();
  await example
    .locator(".fn-lab output")
    .filter({ hasText: "第 3 页" })
    .waitFor();
  const sizes = [];
  for (const w of [1280, 1440, 1920]) {
    await s.resize(w, w === 1280 ? 800 : 970);
    sizes.push(await measureLayout(s));
    await s.capture(folder + "/independent-" + w + ".png");
  }
  await click("对照反例");
  await s.waitFor((v) => v.demo?.endsWith("/compare"), 50000);
  await (await guest(s)).locator(".fn-lab").nth(1).waitFor();
  await s.capture(folder + "/compare-standalone.png");
  await click("返回项目库");
  await s.waitFor((v) => !v.demo && !v.active);
  write(folder, "independent.json", {
    opened: first.demo,
    active: first.active,
    interruptedTo: 3,
    sizes,
    errors: s.errors,
  });
  const query = (payload) =>
    s.page.evaluate((p) => window.workbench.research(p), payload);
  const all = await query({ op: "search", query: "", limit: 1600 });
  console.log("catalog", all.total, all.mode);
  const counts = {},
    unlinked = [],
    invalid = [],
    visited = new Set(),
    skills = [],
    covered = new Set();
  for (const [i, hit] of all.hits.entries()) {
    const row = await query({ op: "read", id: hit.id });
    counts[row.kind] = (counts[row.kind] || 0) + 1;
    if (row.kind === "Skills")
      skills.push({ id: row.id, deps: row.sections[1].title });
    if (row.unavailable) invalid.push(hit.id);
    if (!row.links.length && row.kind !== "上游") unlinked.push(hit.id);
    for (const link of row.links)
      if (row.kind === "规则" && link.kind === "上游")
        covered.add(row.id + " → " + link.id);
    if (row.kind === "动效") assert(row.film && row.code && row.prompt);
    visited.add(row.id);
    if (i % 300 === 0) console.log(i, row.title);
  }
  const results = [];
  for (let i = 0; i < 110; i++) {
    const answer = await query({
      op: "search",
      query: "图片突然换了",
      limit: 6,
    });
    if (answer.ready) break;
    await sleep(900);
  }
  for (const q of [
    "图片突然换了",
    "头像闪了一下",
    "文字在跳",
    "快速连续切换打断",
    "抽屉从按钮打开",
    "分段控件松手切换",
    "远洋货轮燃油发动机维修手册",
  ]) {
    const result = await query({ op: "search", query: q, limit: 6 });
    results.push({ q, ...result });
    console.log(
      q,
      result.mode,
      result.hits
        .map((x) => [x.title.slice(0, 12), x.score?.toFixed(3)])
        .slice(0, 3),
    );
  }
  write(folder, "index.json", {
    counts,
    visited: visited.size,
    invalid,
    unlinked,
    skills,
    examples: [...covered],
    results,
    errors: s.errors,
  });
  console.log(counts, invalid, unlinked.slice(0, 12), covered.size);
  assert.equal(invalid.length, 0);
  assert.equal(unlinked.length, 0);
  assert.equal(results.at(-1).total, 0);
  assert(results.slice(0, -1).every((row) => row.hits.length));
  assert.equal(counts["动效"], 83);
  assert.equal(counts["组件"], 491);
  assert.equal(counts["规则"], 156);
  assert.equal(counts["配方"], 11);
  assert.equal(counts["上游"], 670);
  assert.equal(counts.Skills, 5);
  assert.equal(covered.size, 15);
  assert(results.every((row) => row.ready));
} finally {
  await s.close();
}
