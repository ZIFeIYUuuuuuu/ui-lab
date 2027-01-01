import { session, hosts, sleep } from "./session.mjs";
import { testHost, rubber } from "./source-flow.mjs";
import { point, pick, guest, measureLayout } from "./native.mjs";
import { write, snapshot } from "./receipts.mjs";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const local = createRequire(path.resolve("desktop/mcp/package.json"));
const { Client } = local("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = local(
  "@modelcontextprotocol/sdk/client/stdio.js",
);
const i = Number(process.argv[2]),
  host = hosts[i];
const profile = "local-review-" + i + "-" + Date.now(),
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
let client, wire;
async function connect() {
  await click("启用本机只读连接");
  const v = await wait((d) => d.mcp.active);
  const info = v.mcp;
  assert.equal(info.selection, i ? "LoginForm" : "Catalog");
  assert.equal(info.config.args.length, 2);
  client = new Client(
    { name: "ui-lab-real-acceptance", version: "1.0.0" },
    { capabilities: {} },
  );
  wire = new StdioClientTransport({
    ...info.config,
    env: {
      HOME: process.env.HOME,
      PATH: process.env.PATH,
      LANG: "en_US.UTF-8",
    },
    stderr: "ignore",
  });
  await client.connect(wire);
  const { tools } = await client.listTools();
  assert.equal(tools.length, 9);
  assert(
    tools.every(
      (t) => t.annotations?.readOnlyHint && !t.annotations.destructiveHint,
    ),
  );
  report.contracts = tools.map((t) => t.name);
  return info.project;
}
async function call(name, args, deny = false) {
  const reply = await client.callTool({ name, arguments: args });
  const row = reply.structuredContent;
  assert.equal(
    !!reply.isError,
    deny,
    name + " · " + JSON.stringify(row?.error),
  );
  assert.equal(row.ok, !deny);
  report.mcp.push({
    tool: name,
    result: row.ok ? "OK" : row.error.code,
    size: JSON.stringify(row).length,
  });
  return row.data;
}
async function revoke() {
  const close = new Promise((resolve) => {
    client.onclose = () => resolve(true);
  });
  await click("撤销连接");
  await wait((v) => !v.mcp.active);
  const end = await Promise.race([close, sleep(5000).then(() => false)]);
  assert(end, "the desktop must terminate the stdio connection");
  await client.close();
  client = undefined;
}
try {
  await s.resize(1440, 904);
  await s.mount(host.id);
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
    .fill("沿用现有品牌色，检查主次字色、边界和内外间距，保留交互。");
  await pane.getByLabel("最多修正轮数").selectOption("2");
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
  await click("返回设计面板");
  const cfg = testHost[host.id];
  await pick(s, cfg.target + " button:nth-child(2)", 0.38, 0.44);
  await page.locator(".selection .text-action").first().click();
  await s.waitFor((t) => t.target?.selector === cfg.selector);
  await click("只读 MCP");
  await pane.locator(".q-mcp").waitFor();
  assert.equal((await state()).mcp.active, false);
  const projectId = await connect();
  const componentId = "tabs/sliding-segmented";
  const found = await call("search_components", { query: "共享滑块分段切换" });
  assert(found.items.some((c) => c.id === componentId));
  assert.equal(
    (await call("get_component", { componentId: rubber })).item.access,
    "metadata-only",
  );
  await call("get_component_source", { componentId }, true);
  assert(
    (await call("search_design_knowledge", { query: "可中断过渡" })).items
      .length,
  );
  assert(
    (await call("get_design_recipe", { recipeId: "recipe/toolbar-button" }))
      .item.citations.length,
  );
  assert(
    (await call("search_interaction_recipes", { query: "共享选区" })).items
      .length,
  );
  assert(
    (
      await call("get_interaction_recipe", {
        recipeId: "interaction-recipe/shared-hoverfill",
      })
    ).item.machine.transitions.length,
  );
  const fit = await call("check_component_compatibility", {
    componentId: rubber,
    projectId,
  });
  assert(
    fit.eligibleRecipes.includes("interaction-recipe/shared-hoverfill") &&
      !fit.sourceAvailable,
  );
  const info = (await state()).mcp;
  const analyze = await call("analyze_design_options", {
    projectId,
    componentName: info.selection,
    componentType: "分段选择",
    userGoal: "保持点击和键盘，连续移动选中提示",
  });
  assert(
    analyze.options.length && analyze.excluded.length && analyze.keepOriginal,
  );
  await call(
    "check_component_compatibility",
    { projectId: "unknown", componentId },
    true,
  );
  await call("get_component", { componentId, extra: true }, true);
  await call("write_project", {}, true);
  await shot("mcp");
  await revoke();
  report.revoked = true;
  assert.equal(await pane.count(), 1);
  const opt = pane.getByRole("checkbox", {
    name: "另行允许查询已核准的组件库参考源码",
  });
  assert.equal(await opt.isChecked(), false);
  await opt.check();
  await connect();
  const opened = await call("get_component_source", { componentId });
  assert(
    opened.files.length && opened.files.every((f) => f.code.length && f.sha256),
  );
  report.sourceReceipt = opened.files.map((f) => ({
    file: f.file,
    sha256: f.sha256,
  }));
  await call("get_component_source", { componentId: rubber }, true);
  await call(
    "get_component_source",
    { componentId, filePath: "../package.json" },
    true,
  );
  await call(
    "get_component_source",
    { componentId: "registry/react-bits/rubber-segment" },
    true,
  );
  const disconnected = new Promise((resolve) => {
    client.onclose = () => resolve(true);
  });
  await click("返回设计面板");
  await pick(s, cfg.lock, 0.35, 0.42);
  assert(await Promise.race([disconnected, sleep(7000).then(() => false)]));
  assert.equal((await state()).mcp.active, false);
  report.changedSelectionRevoked = true;
  assert.deepEqual(s.errors, []);
  report.ok = true;
  console.log("PASS", host.id, report.mcp.length);
} catch (e) {
  report.failure = e.message.slice(0, 500);
  console.log("FAIL", report.failure, (await state().catch(() => ({}))).status);
  await shot("failure").catch(() => {});
  throw e;
} finally {
  if (client) await client.close().catch(() => {});
  await s.close();
  report.final = snapshot(host);
  write(root, "result.json", report);
  assert.deepEqual(report.final, before);
}
