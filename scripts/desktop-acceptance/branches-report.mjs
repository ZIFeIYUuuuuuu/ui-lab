import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { snapshot, write } from "./receipts.mjs";
import { hosts } from "./session.mjs";
const root = "reports/branches-2026-12-27";
const file = (dir, key) => path.join(root, dir, key);
const read = (dir, key) => JSON.parse(fs.readFileSync(file(dir, key), "utf8"));
const asset = (dir, key) => {
  const p = file(dir, key);
  assert.ok(fs.statSync(p).size > 0, p);
  return path.relative(root, p);
};
const reports = fs
  .readdirSync(root)
  .filter((dir) => fs.existsSync(file(dir, "report.json")))
  .sort()
  .map((dir) => ({ dir, ...read(dir, "report.json") }));
const verifyApp = () => {
  execFileSync("codesign", ["--verify", "desktop/dist/UI Lab.app"]);
  const log = fs.readFileSync(root + "/package.log", "utf8");
  assert.match(log, /Strict TS runtime passed/);
  assert.match(log, /Local UI Lab launcher/);
};
function evidence(host) {
  const snapshotHead = snapshot(host).head;
  const all = reports.filter((r) => r.baseline.head === snapshotHead);
  function last(test) {
    const item = all.findLast((r) => test(r));
    assert.ok(item, host.id + " 缺少对应验收 " + test.toString());
    assert.deepEqual(item.errors, []);
    assert.deepEqual(item.baseline, item.final);
    return item;
  }
  const mix = last((r) => r.ok && r.mode === "mix" && r.cart);
  const merged = mix.history.find((v) => v.id === mix.mix);
  const donors = read(mix.dir, "mix/A/manifest.json").imported;
  assert.equal(new Set(donors.map((d) => d.id)).size, 3);
  const donorIds = donors.map((d) => d.id);
  assert.equal(merged.parent, mix.parent);
  const local = last(
    (r) =>
      r.ok &&
      r.cards?.[0] === mix.parent &&
      r.zero === mix.parent &&
      donorIds.includes(r.region?.id),
  );
  assert.equal(local.cards.length, 3);
  assert.deepEqual(
    local.outcomes.map((v) => v.major.display),
    ["grid", "grid", "flex"],
  );
  const mid = last((r) => r.ok && r.mode === "mid" && r.parent === mix.parent);
  const ai = last((r) => r.ok && r.ai && donorIds.includes(r.ai));
  const imported = last(
    (r) =>
      r.interaction && r.mode !== "replay" && donorIds.includes(r.interaction),
  );
  const replay = last(
    (r) =>
      r.ok && r.mode === "replay" && r.interaction === imported.interaction,
  );
  const restore = last(
    (r) =>
      r.ok &&
      r.mode === "restore" &&
      r.reduce &&
      r.history?.some((n) => n.id === mix.mix),
  );
  assert.deepEqual(restore.layers, mix.layers);
  for (const size of [1280, 1920]) {
    const bounds = restore.layout[size];
    assert.equal(bounds.boxes.overflow, 0);
    assert.ok(bounds.views.every((view) => view.overlap === 0));
  }
  for (const r of [local, mid, ai, replay, mix, restore])
    assert.ok(r.runtime.packaged);
  const from = (id) => mix.history.find((v) => v.id === id);
  for (const d of donors) {
    const p = from(d.id).parts.find((part) => part.selector === d.selector);
    assert.equal(mix.layers[d.selector].computed.signature, p.revision);
    assert.equal(mix.layers[d.selector].from, p.from);
  }
  const batch = read(local.dir, "page/draw.json"),
    feedback = read(ai.dir, "ai/A/run.json"),
    rubber = read(imported.dir, "rubber/A/run.json");
  assert.ok(feedback.tokens > 0 && rubber.tokens > 0);
  assert.ok(batch.cards.every((c) => c.stage === "ready"));
  const neg = read(mix.dir, "receipt/negative.json"),
    checks = read(mix.dir, "receipt/verdict.json"),
    hashes = read(mix.dir, "receipt/hashes.json");
  assert.ok(
    neg.verdict === "blocked" &&
      neg.error.includes("锁定部件") &&
      neg.faults.some((x) => x.before !== x.broken),
  );
  assert.equal(checks.stage, "verified");
  assert.equal(checks.checks.length, 4);
  for (const width of [1280, 1440])
    for (const mode of ["reduce", "no-preference"]) {
      assert.ok(
        checks.checks.some(
          (x) => x.width === width && x.mode === mode && x.issues.length === 0,
        ),
      );
    }
  assert.ok(
    hashes.written.every((row) => row.expected === row.actual) &&
      hashes.written.length > 1,
  );
  assert.ok(hashes.restored.every((row) => row.before === row.actual));
  assert.deepEqual(hashes.baseline, hashes.final);
  assert.deepEqual(snapshot(host), hashes.baseline);
  if (host.id === "Moyag OS")
    assert.equal(read(mix.dir, "receipt/typecheck.json").result, "passed");
  for (const d of [
    mix.drag,
    replay.drag,
    restore.drag,
    restore.reduce,
    imported.drag,
  ]) {
    assert.equal(d.keyboardConfirmation, false);
    assert.notEqual(d.before, d.after);
    if (host.id === "Fieldnotes") assert.notEqual(d.beforeCount, d.afterCount);
  }
  const blend = last((r) => r.mode === "blend" && r.ok);
  assert.equal(blend.sources.length, 3);
  assert.equal(blend.restored, blend.assembled);
  assert.notEqual(blend.original.signature, blend.finalStyle.signature);
  assert.equal(blend.group.kind, "interaction");
  assert.notEqual(blend.drag.before, blend.drag.after);
  assert.equal(blend.drag.keyboardConfirmation, false);
  const pictures = [
    ["整页 · A", local, "direction-0"],
    ["整页 · B", local, "direction-1"],
    ["整页 · C", local, "direction-2"],
    ["并排比较", local, "paired"],
    ["Codex 整页", ai, "ai-page"],
    ["框选区域", local, "framing"],
    ["细节微调 · 20", local, "region"],
    ["返回父版 · 0", local, "zero"],
    ["部件 · 55", mid, "mid"],
    ["版本树", restore, "tree"],
    ["跨版选择", mix, "cart"],
    ["组合结果", mix, "merged"],
    ["源码差异", mix, "receipt/diff"],
    ["锁定拦截", mix, "receipt/blocked"],
    ["通过复核", mix, "receipt/verified"],
    ["写回并拖选", mix, "receipt/applied-drag"],
    ["撤销", mix, "receipt/restored"],
    ["减弱动态", restore, "reduced"],
    ["1280 窗口", restore, "tree-1280"],
    ["1920 窗口", restore, "tree-1920"],
    ["原版取三处", blend, "only-three"],
    ["仅换交互外观", blend, "styled"],
    ["多级分支", blend, "lineage"],
  ].map(([label, run, image]) => ({
    label,
    file: asset(run.dir, image + ".png"),
  }));
  const links = [
    ["整页抽卡录屏", local, "workflow.mp4"],
    ["组合与回滚录屏", mix, "workflow.mp4"],
    ["三版及选区", local, "report.json"],
    ["部件分支", mid, "report.json"],
    ["整页模型记录", ai, "ai/A/run.json"],
    ["交互模型记录", imported, "rubber/A/run.json"],
    ["交互恢复", replay, "report.json"],
    ["三版来源", mix, "report.json"],
    ["累计 Diff", mix, "receipt/source.diff"],
    ["反向验证", mix, "receipt/negative.json"],
    ["写回核验", mix, "receipt/verdict.json"],
    ["写回与撤销摘要", mix, "receipt/hashes.json"],
    ["冷启动", restore, "report.json"],
    ["同部件换样式", blend, "report.json"],
  ].map(([label, run, k]) => ({ label, file: asset(run.dir, k) }));
  const motion =
    host.id === "Fieldnotes"
      ? "筛选条从第一项拖到第二项，列表从 " +
        mix.drag.beforeCount +
        " 条更新为 " +
        mix.drag.afterCount +
        " 条"
      : "登录方式从第一项拖到第二项，密码框消失。未填写或提交表单";
  return {
    name: host.id,
    route: host.id === "Fieldnotes" ? "/" : "/login",
    electron: mix.runtime.electron,
    areas: read(local.dir, "page.json").enabled.length,
    model: feedback.model,
    calls: [feedback.tokens, rubber.tokens],
    files: hashes.written.length,
    baseline: hashes.final,
    transaction: hashes.transaction,
    lock: mix.lock,
    verified: checks.checks.length,
    layout: local.outcomes.map((o) => o.major.display),
    imported: donors.map((d) => ({
      name: from(d.id).name,
      selector: d.selector,
      kind: mix.layers[d.selector].kind,
      revision: mix.layers[d.selector].revision,
      id: d.id,
    })),
    parents: {
      base: mix.parent,
      region: local.region.id,
      component: mid.mid,
      mix: mix.mix,
    },
    motion,
    pictures,
    links,
  };
}
verifyApp();
const cases = hosts.map((host) => evidence(host));
write(root, "summary.json", cases);

const md =
  [
    "# UI Lab 桌面端 · 整页设计与跨版组合",
    "",
    "实测日期 2026-12-27，macOS，Electron " +
      cases[0].electron +
      "。使用仓库内独立登记的两个真实前端快照。应用打包、签名核验、严格类型检查和运行时摘要检查通过。可打开[图文与录屏](index.html)或[机器核对记录](summary.json)。",
    "",
    "## 验收范围",
    "",
    "- 每个项目实抽 3 个本地整页源码候选，比较 A 和 C，收藏两版并重命名 A。把鼠标拖过原页区域，按 20 生成微调版，再按 0 恢复父版，核对区域样式。重启后从收藏搜索打开 A，拾取一个真实部件按 55 生成同父的另一分支。另由 Codex 按 86 生成整页方案。",
    "- 以 A 为底，从真实 Codex 整页、框选子版和独立 Codex 交互版各取一处。核对页面上四处实测样式版本标记、来源和未替换的底版结构。组合、恢复和本地排版均无新模型请求。交互在实际写回后和冷启动重新打开后都用鼠标拖动。重启后还在减弱动态下反向拖动。",
    "- 另从原版直接组合三个部件。对同一位置连续选择两种来源，确认后选生效。给组合版已有拖选交互的部件单独换入另一版样式，核对作用域保留、样式改变、拖选生效，再返回父版复查。",
    "- 用真实验证页面单独改坏锁定标题的颜色，确认没有写回按钮。恢复干净验证页，按 1440×900、1280×800 和普通、减弱动态复核。审核差异、写回并核对逐文件摘要，再从应用撤销，校验所有跟踪文件、Git 基线和工作树数量。另检查版本面板在 1280 与 1920 两档窗口下与原生网页无重叠。",
    "",
    "| 项目 | 整页区域 | 组合写回文件 | 核验通过 | 撤销后跟踪文件 |",
    "| --- | ---: | ---: | ---: | ---: |",
    ...cases.map(
      (c) =>
        "| " +
        c.name +
        " " +
        c.route +
        " | " +
        c.areas +
        " | " +
        c.files +
        " | " +
        c.verified +
        "/4 | " +
        c.baseline.files +
        " |",
    ),
    ...cases.flatMap((c) => [
      "",
      "## " + c.name + " · " + c.route,
      "",
      c.motion + "。",
      "",
      "整页及交互使用 " +
        c.model +
        "，两次实际请求分别记录 " +
        c.calls.join("、") +
        " tokens。",
      "",
      ...c.imported.map(
        (t) =>
          "- " +
          t.name +
          " → `" +
          t.selector +
          "`，" +
          (t.kind === "style" ? "样式" : "带交互") +
          "，生效标记 `" +
          t.revision +
          "`。",
      ),
      "",
      "标题保护拦截命中 `" +
        c.lock +
        "`。写回事务 `" +
        c.transaction +
        "`。撤销后 Git 干净，工作树数量为 " +
        c.baseline.trees +
        "。跟踪文件 SHA-256 汇总为 `" +
        c.baseline.digest +
        "`。",
      "",
      c.links.map((x) => "[" + x.label + "](" + x.file + ")").join(" · "),
    ]),
    "",
    "## 范围和过程记录",
    "",
    "- 首轮在 Electron 开发入口真实生成了两版交互并成功拖选，测试脚本随后精确匹配带数量的版本树按钮失败。保留原始记录。修正定位后从已打包的桌面端重新打开同一来源，复验拖选和版本树，使用同一份真实交互源码组合。原始失败记录没有改写为通过。",
    "- 本报告引用通过的关联分支和对应模型运行记录。目录保留早期预检拦截、界面定位失败及重新验收的原始证据。实拍录屏为系统窗口间隔采样，非逐帧性能测量。",
    "- 使用独立验收配置，默认工作区不会自动出现验收分支。Moyag OS 仅在 /login 切换登录方式，未登录、未提交业务表单，登录后页面另行验证。原业务仓库未参与写回。",
    "- 结构变化使用 CSS Grid 与 Flex，作用于能可靠定位的 React 源码。可见区域受 DOM、定位、源码和锁约束。检查结果表示与原页相比没有新增受检问题，不代表原页完全符合无障碍标准。未验证跨项目或其他框架间的迁移。",
  ].join("\n") + "\n";
fs.writeFileSync(root + "/验收.md", md);
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const html = `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>整页设计与版本组合 · UI Lab 验收</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f8f9;color:#1a2128;font:15px/1.6 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}main{max-width:1410px;padding:0 4vw 58px;margin:auto}
header,nav,.bar,.pills,.actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header{height:70px;justify-content:space-between;border-bottom:1px solid #d7dbdf}
header strong{font-size:17px;letter-spacing:-.4px}a{color:#493cbb;text-decoration:none}a:hover{text-decoration:underline}
small,.note{color:#5d6673}h1{font-size:clamp(26px,3vw,41px);line-height:1.2;letter-spacing:-.04em;margin:28px 0 12px}
h2{margin:0;font-size:20px}p{margin:6px 0}.copy{max-width:850px}
button{color:#424953;cursor:pointer;border:0;border-radius:8px;background:transparent;padding:7px 12px;font:inherit}
button:hover{background:#e7e8eb}button[aria-pressed=true]{background:#232631;color:#fff}button:focus-visible{outline:3px solid #b5acff}
nav{margin:24px 0 10px;gap:6px}nav button{font-weight:600;border:1px solid #dfe2e5}
.bar{justify-content:space-between;margin:0 0 12px}.ok{color:#146452;background:#e4f5ed;padding:5px 11px;border-radius:8px;font-size:14px}
.stage{display:grid;grid-template-columns:148px minmax(0,1fr);background:white;border:1px solid #dfe2e5;border-radius:14px;padding:12px;gap:12px;margin-top:18px}
aside{overflow:auto;display:flex;flex-direction:column;gap:3px;max-height:76vh}aside button{text-align:left;padding:6px 10px;white-space:nowrap;font-size:14px}
aside button[aria-pressed=true]{color:#4734bf;background:#eeecff;font-weight:600}
figure{margin:0;display:flex;align-items:center;justify-content:center;background:#f1f2f5;border-radius:9px;min-height:300px;overflow:hidden}
figure img{max-height:76vh;max-width:100%;display:block}figure a{cursor:zoom-in}
.pills{margin:16px 0 10px;justify-content:space-between;font-size:14px}
.cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin:12px 0}
.cols article{padding:15px 17px;border:1px solid #dfe2e5;border-radius:10px;background:white}
article b,article code{display:block;overflow-wrap:anywhere}code{font-size:13px;color:#515b6a}
.actions{margin-top:16px;gap:10px 18px;font-size:14px}.foot{margin-top:28px;border-top:1px solid #d7dbdf;padding-top:16px;font-size:14px}
@media(max-width:840px){.stage,.cols{grid-template-columns:1fr}aside{flex-direction:row}figure{min-height:170px}}
</style><main>
<header><strong>UI Lab　/　桌面实测</strong><small>2026.12.27　macOS　·　Electron ${esc(cases[0].electron)}</small></header>
<h1>整页设计与跨版本组合</h1>
<p class="copy note">从三个整页方向中选一版作底稿，再合入其他版本的样式和拖选交互。以下画面来自本机独立前端快照。选择步骤查看原始实拍，点击图片可查看大图。</p>
<nav aria-label="项目">${cases.map((c, i) => '<button aria-pressed="' + (i === 0) + '">' + esc(c.name) + "　" + esc(c.route) + "</button>").join("")}</nav>
${cases
  .map(
    (c, index) => `<section ${index ? "hidden" : ""}>
<div class="bar"><p>${esc(c.motion)}。</p><span class="ok">${c.verified}/4 复核通过　·　${c.files} 个文件写回后已撤销</span></div>
<div class="stage"><aside aria-label="实拍步骤">${c.pictures.map((x, k) => '<button data-file="' + esc(x.file) + '" aria-pressed="' + (k === 0) + '">' + esc(x.label) + "</button>").join("")}</aside>
<figure><a href="${esc(c.pictures[0].file)}"><img alt="${esc(c.name)} 整页 A" src="${esc(c.pictures[0].file)}"></a></figure></div>
<div class="pills"><span class="note">整页选中 ${c.areas} 个区域　·　真实写回后核对 ${c.baseline.files} 个受跟踪文件</span>
<a href="${esc(c.links[0].file)}">查看整页抽卡录屏 ↗</a><a href="${esc(c.links[1].file)}">查看组合与回滚录屏 ↗</a></div>
<h2>底版合入的三个部件</h2>
<div class="cols">${c.imported.map((v) => "<article><small>" + esc(v.kind === "interaction" ? "带交互" : "样式") + "</small><b>" + esc(v.name) + "</b><code>" + esc(v.selector) + "</code></article>").join("")}</div>
<p class="note">组合后保持底版其他区域，故意改坏受保护标题的颜色时，桌面端阻止了写回。正常复核覆盖 1280 与 1440 宽度、普通与减弱动态。</p>
<div class="actions">${c.links
      .slice(2)
      .map((a) => '<a href="' + esc(a.file) + '">' + esc(a.label) + "</a>")
      .join("")}</div>
</section>`,
  )
  .join("")}
<div class="foot note">验收使用独立配置，Moyag OS 限登录前页面。首轮真实交互生成后曾遇到脚本找不到带计数的按钮，已从打包版复验同一来源。 <a href="验收.md">完整范围与过程</a>　<a href="summary.json">核验摘要</a>　<a href="package.log">打包日志</a></div>
</main><script>
const pages=[...document.querySelectorAll("section")];
const toggle=(array,active)=>array.forEach((n,i)=>n.setAttribute("aria-pressed",String(i===active)));
const tabs=[...document.querySelectorAll("nav button")];
tabs.forEach((button,k)=>button.onclick=()=>{toggle(tabs,k);pages.forEach((p,i)=>p.hidden=k!==i)});
pages.forEach(page=>{
 const list=[...page.querySelectorAll("aside button")];
 const img=page.querySelector("img");
 list.forEach((button,k)=>button.onclick=()=>{toggle(list,k);img.alt=button.innerText;img.parentNode.href=img.src=button.dataset.file});
});
</script></html>`;
fs.writeFileSync(root + "/index.html", html);
console.log(
  "证据复核完成",
  cases.map((c) => [c.name, c.areas, c.verified, c.files, c.baseline.files]),
);

import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 950 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(root, "index.html")).href);
  for (const [idx, entry] of cases.entries()) {
    await page.getByRole("navigation").getByRole("button").nth(idx).click();
    const section = page.locator("section:visible");
    const picture = section.locator("figure img");
    for (const title of entry.pictures) {
      await section
        .getByRole("button", { name: title.label, exact: true })
        .click();
      await picture.evaluate((img) => img.decode());
      assert.ok((await picture.getAttribute("src")).endsWith(title.file));
      if (title.label === "跨版选择") {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: root + "/实拍索引-" + idx + ".png" });
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log("实拍索引切换和截图资源全部通过");
} finally {
  await browser.close();
}
