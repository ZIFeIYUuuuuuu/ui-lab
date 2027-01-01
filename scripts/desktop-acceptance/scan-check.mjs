import assert from "node:assert/strict";
import { sleep } from "./session.mjs";
import { point, guest, measureLayout, pick } from "./native.mjs";
import { write } from "./receipts.mjs";
import { testHost } from "./source-flow.mjs";
const recipe = "interaction-recipe/shared-hoverfill";
const panel = (s) => s.page.locator(".knowledge");
const ask = (s, op) =>
  s.page.evaluate((op) => window.workbench.research(op), op);
const click = async (s, label) => s.button(label).click();
const snap = async (s, root, file) => {
  await sleep(300);
  await s.capture(root + "/" + file + ".png");
};
const inspect = async (s) => ask(s, { op: "scan" });
const full = async (s) => {
  await click(s, "项目扫描");
  await panel(s).locator("[data-project-scan]").waitFor({ timeout: 45000 });
  return inspect(s);
};
export async function inventory(s, root, host) {
  const config = testHost[host.id],
    next = host.framework === "Next.js" || host.id === "Moyag OS";
  const { report } = await full(s);
  write(root, "project.json", report);
  console.log(
    "scanned",
    report.framework,
    report.files,
    report.definitions.length,
    report.tokens.length,
    report.routes.map((r) => r.route),
  );
  assert(
    report.files > 0 &&
      report.tokens.length > 0 &&
      report.definitions.length > 0 &&
      report.links.length > 0,
  );
  assert(report.dependencies.some((d) => d.name === "react"));
  assert(
    report.definitions.some(
      (d) => d.name === (next ? "LoginForm" : "Catalog") && d.usages.length > 0,
    ),
  );
  assert(
    report.routes.some(
      (d) => d.route === (next ? "/privacy-policy" : "/#/knowledge/:id"),
    ),
  );
  await snap(s, root, "dashboard");
  const query = s.page.getByLabel("检索项目扫描结果");
  await query.fill(next ? "EntryDialog" : "Catalog");
  const item = panel(s)
    .locator("[data-definition]")
    .filter({ hasText: next ? "EntryDialog" : "Catalog" })
    .first();
  await item.locator("summary").click();
  await snap(s, root, "definition");
  if (next) {
    const d = report.definitions.find((d) => d.name === "EntryDialog");
    assert(d?.props.length && d.usages.length);
  }
  await panel(s).locator(".scan-totals button").nth(1).click();
  await snap(s, root, "routes");
  await panel(s).locator(".scan-totals button").nth(2).click();
  await snap(s, root, "tokens");
  await panel(s).locator(".scan-totals button").nth(3).click();
  await snap(s, root, "dependencies");
  await click(s, "重新扫描");
  await s.page
    .locator('.scan-panel[aria-busy="false"]')
    .waitFor({ timeout: 52000 });
  const second = await inspect(s);
  assert.equal(second.report.key, report.key);
  assert.notEqual(second.report.scannedAt, report.scannedAt);
  await click(s, "关闭知识库");
  const ui = await guest(s);
  const group = ui.locator(config.target + " button");
  const act = () =>
    group.evaluateAll((nodes) =>
      nodes.findIndex((n) => n.getAttribute("aria-pressed") === "true"),
    );
  const before = await act();
  const p = await point(s, config.target + " button:nth-child(2)");
  await ui.keyboard.down("Alt");
  try {
    await ui.mouse.click(p.x, p.y);
  } finally {
    await ui.keyboard.up("Alt");
  }
  const chosen = await s.waitFor((v) => v.target?.tag === "button", 12000);
  assert.equal(await act(), before);
  assert.equal(chosen.target.meaning.family, "按钮");
  const option = await inspect(s);
  assert.notEqual(
    option.selection.matches.find((v) => v.id === recipe).verdict,
    "通过",
  );
  write(root, "option.json", {
    before,
    after: await act(),
    selection: option.selection,
  });
  await snap(s, root, "option");
  for (const index of [2, 1]) {
    const p = await point(
      s,
      config.target + " button:nth-child(" + index + ")",
    );
    await ui.mouse.click(p.x, p.y);
    await sleep(400);
    assert.equal(await act(), index - 1);
  }
  assert.equal(await act(), before);
  console.log("option pick preserved selection; two live switches");
}
export async function gates(s, root, host) {
  const info = await inspect(s),
    selection = info.selection;
  write(root, "selection-scan.json", selection);
  console.log(
    "mapping",
    selection.meaning.family,
    selection.meaning.confidence,
    selection.meaning.bindings,
    selection.observed.events,
  );
  assert.equal(selection.meaning.family, "分段选择");
  assert.equal(selection.meaning.confidence, "高");
  assert(selection.meaning.facts.includes("shared-owner"));
  assert(
    selection.observed.events.click >= 2 &&
      selection.observed.events.changes >= 2,
  );
  assert.equal(selection.matches.length, 11);
  const match = selection.matches.find((v) => v.id === recipe);
  if (match.verdict !== "通过") console.log(match.gates);
  assert.equal(match.verdict, "通过");
  assert(match.handlers.includes("tabs/rb-rubber-segment"));
  assert(selection.matches.some((v) => v.verdict === "不适用"));
  const guard = s.page.locator(".guard");
  await guard.locator("summary").click();
  const lock = guard.getByRole("button", { name: "动效", exact: true });
  await lock.click();
  await s.waitFor((v) => v.properties.includes("motion"));
  await s.page.locator(".basis-link").click();
  const box = panel(s);
  await box.locator(".fit-table summary").click();
  await box.locator('[data-fit="' + recipe + '"]').click();
  await box.locator('[data-verdict="不通过"]').waitFor();
  const button = s.button("带入当前选区");
  assert(await button.isDisabled());
  const issue = (await inspect(s)).selection.matches.find(
    (x) => x.id === recipe,
  );
  assert.equal(issue.gates.find((g) => g.area === "锁定").status, "不通过");
  await box.locator(".fit-view details summary").click();
  await snap(s, root, "lock-rejection");
  write(root, "lock-rejection.json", issue);
  await click(s, "关闭知识库");
  await lock.click();
  await s.waitFor((v) => !v.properties.includes("motion"));
  await guard.locator("summary").click();
  const open = await full(s);
  assert.equal(open.report.key, info.report.key);
  await panel(s).locator(".scan-current").click();
  await box.locator(".fit-table summary").click();
  await snap(s, root, "compatibility");
  const evidence = await measureLayout(s);
  write(root, "compatibility-window.json", evidence);
  await box.locator('[data-fit="' + recipe + '"]').click();
  await box.locator('[data-verdict="通过"]').waitFor();
  await box.locator(".fit-view details summary").click();
  await snap(s, root, "match");
  await click(s, "关闭知识库");
  console.log(
    "compatibility blocked with motion lock, allowed after unlock",
    host.id,
  );
}
export function verifyScanManifest(manifest) {
  const analysis = manifest.decision.analysis;
  assert(analysis.meaning.facts.includes("shared-owner"));
  assert(analysis.matches.some((x) => x.id === recipe && x.verdict === "通过"));
  assert.equal(analysis.meaning.definition.file, manifest.target.file);
  assert.equal(analysis.meaning.definition.digest, manifest.target.digest);
}
export async function revisitScan(s, root, initial, id) {
  const shown = await full(s);
  assert(shown.selection?.meaning && shown.report.key !== initial.key);
  write(root, "candidate-scan.json", {
    key: shown.report.key,
    before: initial.key,
    context: shown.context,
    selection: shown.selection,
  });
  assert.equal(shown.context, "隔离候选");
  await snap(s, root, "candidate-scan");
  await click(s, "关闭知识库");
  await s.waitFor((v) => v.current === id);
}
export async function verifyRestoredScan(s, root, before) {
  const snapshot = await full(s);
  assert.equal(snapshot.report.key, before.key);
  write(root, "restored-scan.json", {
    initial: before.key,
    restored: snapshot.report.key,
    scannedAt: snapshot.report.scannedAt,
  });
  await click(s, "关闭知识库");
}
export async function readOnly(s, root, host) {
  await s.mount(host.id);
  await inventory(s, root, host);
  const config = testHost[host.id];
  await pick(s, config.target + " button:nth-child(2)", 0.38, 0.44);
  await s.page.locator(".selection .text-action").first().click();
  await s.waitFor((v) => v.target?.selector === config.selector);
  await gates(s, root, host);
}
