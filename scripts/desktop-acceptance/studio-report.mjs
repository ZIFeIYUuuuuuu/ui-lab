import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { hosts } from "./session.mjs";
import { snapshot, write } from "./receipts.mjs";
const root = "reports/studio-2026-12-27";
const read = (dir, file) =>
  JSON.parse(fs.readFileSync(path.join(root, dir, file), "utf8"));
const all = fs
  .readdirSync(root)
  .filter((d) => fs.existsSync(path.join(root, d, "report.json")))
  .sort()
  .map((dir) => ({ dir, ...read(dir, "report.json") }));
const shortcuts = read(".", "shortcuts.json");
const asset = (r, k) => {
  const p = path.join(r.dir, k);
  assert.ok(fs.statSync(path.join(root, p)).size > 10, p);
  return p;
};
const cases = hosts.map((host, i) => {
  const baseline = snapshot(host);
  assert.ok(baseline.trees === 1 && baseline.clean);
  const records = all.filter((r) => r.name === host.id && r.ok && r.packaged);
  const last = (mode, condition = () => true) => {
    const match = records.findLast(
      (row) => row.mode === mode && condition(row),
    );
    assert.ok(match, host.id + " 缺少 " + mode);
    assert.deepEqual(match.errors, []);
    assert.deepEqual(match.baseline, baseline);
    assert.deepEqual(match.final, baseline);
    return match;
  };
  const first = last("create"),
    blocked = last("block"),
    system = last("system", (r) => r.secondApplied),
    again = last("verify", (r) => r.theme === system.theme);
  const recording = last("gesture", (r) => r.recording.trace.pointer?.length);
  const design = last(i ? "optimize" : "recreate");
  const measured = last("gesture", (r) => r.recording.id === design.clip);
  const profile = shortcuts.find((s) => s.project === host.id);
  assert.equal(profile.id, system.theme);
  assert.equal(profile.transaction, system.transaction);
  assert.equal(recording.source, first.generated);
  assert.equal(first.generated, system.parent);
  assert.equal(measured.source, first.generated);
  const checks = read(system.dir, "receipt/verdict.json"),
    hashes = read(system.dir, "receipt/hashes.json");
  assert.equal(checks.stage, "verified");
  assert.equal(checks.checks.length, 4);
  for (const width of [1280, 1440])
    for (const mode of ["no-preference", "reduce"])
      assert.ok(
        checks.checks.some(
          (c) => c.width === width && c.mode === mode && !c.issues.length,
        ),
      );
  assert.ok(hashes.written.every((f) => f.expected === f.actual));
  assert.ok(hashes.restored.every((f) => f.before === f.actual));
  assert.deepEqual(hashes.final, baseline);
  for (const doc of [
    "Design.md",
    "Rules.md",
    ".agents/skills/ui-lab-design/SKILL.md",
  ]) {
    assert.ok(hashes.written.some((v) => v.path === doc));
    assert.ok(fs.existsSync(path.join(system.export, doc)));
  }
  assert.equal(system.main.brand, system.second.brand);
  assert.equal(system.main.brand, system.secondApplied.brand);
  assert.equal(system.secondApplied.path, system.alternate);
  assert.equal(system.secondApplied.overflow, 0);
  assert.equal(again.applied.radius, "13px");
  assert.equal(again.changed.radius, "19px");
  assert.ok(
    again.draftRefresh &&
      again.linked.includes("项目经验") &&
      again.method.startsWith("term/"),
  );
  assert.ok(
    blocked.failure.auto &&
      !blocked.failure.enabled &&
      blocked.reason.includes("锁定部件"),
  );
  assert.ok(again.portfolio.feedback.some((f) => f.id === blocked.failure.id));
  for (const v of [recording.image, recording.video, recording.site])
    assert.ok(v.palette.length > 2);
  assert.ok(
    recording.recording.trace.pointer.length > 6 &&
      recording.recording.trace.ticks > 5 &&
      recording.marked.length,
  );
  for (const data of [
    recording.direct,
    recording.reverse,
    first.drag,
    system.drag,
    again.drag,
    design.drag,
  ]) {
    assert.equal(data.keyboardConfirmation, false);
    assert.notEqual(data.before, data.after);
    if (i === 0) assert.notEqual(data.beforeCount, data.afterCount);
  }
  const prefs = system.feedback
    .filter((f) => f.enabled)
    .slice(-12)
    .map((f) => f.id);
  assert.ok(prefs.length);
  assert.deepEqual(design.experiences, prefs);
  const jobs = [first, design].map((r) => {
    const source = read(r.dir, "codex/A/run.json"),
      manifest = read(r.dir, "codex/A/manifest.json");
    assert.ok(
      r.insight.tokens > 0 &&
        source.tokens > 0 &&
        r.insight.refs.includes("tabs/rb-rubber-segment"),
    );
    assert.equal(manifest.study.mode, r.insight.mode);
    assert.ok(manifest.request.promptDigest.length === 64);
    assert.ok(
      r.insight.rules.some((k) => k.startsWith("term/")) &&
        r.insight.rules.some((k) => !k.startsWith("term/")),
    );
    return {
      mode: r.insight.mode,
      analysis: r.insight.tokens,
      source: source.tokens,
      model: source.model,
      refs: r.insight.refs,
      rules: r.insight.rules,
      version: r.generated,
    };
  });
  const pictures = [
    ["逐帧走查", recording, "timeline"],
    ["指针轨迹", recording, "trajectory"],
    ["帧批注", recording, "marked"],
    ["网页参考", recording, "site"],
    ["视频参考", recording, "video"],
    ["截图参考", recording, "image"],
    ["参考分析", design, "analysis"],
    ["补动效", first, "interactive"],
    [jobs[1].mode + "结果", design, "interactive"],
    ["并排看参考", design, "compare"],
    ["候选与偏好", system, "preferences"],
    ["主题抽卡", again, "deck"],
    ["实时调参", again, "live"],
    ["第二页预览", system, "secondary"],
    ["设计规范", system, "export-Design"],
    ["Rules", system, "export-Rules"],
    ["项目 Skill", system, "export-SKILL"],
    ["锁定拦截", blocked, "blocked"],
    ["源码差异", system, "receipt/diff"],
    ["复核结果", system, "receipt/verified"],
    ["写回后第二页", system, "verified-second"],
    ["真实拖选", system, "receipt/applied-drag"],
    ["撤销", system, "receipt/restored"],
    ["重启恢复", again, "recovered"],
    ["组件经验", again, "library"],
    ["规则经验", again, "rule"],
    ["1280 窗口", again, "compact"],
    ["1920 窗口", again, "wide"],
  ].map(([label, r, key]) => ({ label, file: asset(r, key + ".png") }));
  const links = [
    ["逐帧与参考录屏", recording, "workflow.mp4"],
    ["写回与撤销录屏", system, "workflow.mp4"],
    ["轨迹和实测数据", recording, "report.json"],
    ["模型取样来源", measured, "report.json"],
    ["补动效生成", first, "codex/A/run.json"],
    ["后续创作", design, "report.json"],
    ["生成清单", design, "codex/A/manifest.json"],
    ["主题和规范", system, "report.json"],
    ["写回 Diff", system, "receipt/source.diff"],
    ["拦截证据", blocked, "report.json"],
    ["复核记录", system, "receipt/verdict.json"],
    ["撤销摘要", system, "receipt/hashes.json"],
    ["冷启动与偏好", again, "report.json"],
  ].map(([label, r, k]) => ({ label, file: asset(r, k) }));
  for (const link of links.slice(0, 2)) {
    const info = JSON.parse(
      execFileSync(
        "ffprobe",
        [
          "-v",
          "error",
          "-show_entries",
          "stream=codec_type,nb_frames",
          "-of",
          "json",
          path.join(root, link.file),
        ],
        { encoding: "utf8" },
      ),
    );
    assert.ok(
      info.streams.some(
        (st) => st.codec_type === "video" && Number(st.nb_frames) > 0,
      ),
    );
  }
  const extra = recording.recording.trace;
  return {
    name: host.id,
    route: host.route,
    second: system.alternate,
    profile,
    baseline,
    jobs,
    documents: system.export,
    files: hashes.written.length,
    verified: checks.checks.length,
    areas: recording.recording.frames.length,
    ticks: extra.ticks,
    points: extra.pointer.length,
    motion: i ? "拖选切换登录方式，未提交表单" : "拖选结果 156 → 85 → 156 条",
    transaction: hashes.transaction,
    lock: blocked.reason,
    links,
    pictures,
    imported: [
      {
        kind: "采样",
        name: extra.ticks + " 次浏览器采样",
        selector: extra.pointer.length + " 个指针点",
      },
      {
        kind: "真实 Codex",
        name: jobs.map((j) => j.mode).join("、"),
        selector: jobs[1].refs[0],
      },
      {
        kind: "项目主题",
        name: profile.version + " · " + system.applied.radius,
        selector: system.alternate,
      },
    ],
  };
});
execFileSync("codesign", ["--verify", "desktop/dist/UI Lab.app"]);
assert.match(
  fs.readFileSync(root + "/package.log", "utf8"),
  /Strict TS runtime passed/,
);
write(root, "summary.json", cases);
const electron = JSON.parse(
  fs.readFileSync("desktop/node_modules/electron/package.json", "utf8"),
).version;
const report =
  [
    "# UI Lab 设计台 · 第三阶段桌面验收",
    "",
    "2026-12-27　macOS　Electron " +
      electron +
      "　[操作实拍与录屏](index.html) · [自动核对结果](summary.json) · [打包日志](package.log)",
    "",
    "原路线图按 P1 列出的第三阶段五项，本次全部纳入优先实现。使用独立配置和已登记的真实前端 Git 快照。验证覆盖打包后的应用、真实本机 Codex、独立工作树与文件写回。",
    "",
    "| 项目 | 跨页检查 | 变化帧 | 浏览器采样 | 指针点 | 复核 | 写回文件 | 撤销后跟踪文件 |",
    "|---|---|---:|---:|---:|---:|---:|---:|",
    ...cases.map(
      (c) =>
        "| " +
        c.name +
        " | `" +
        c.route +
        "` → `" +
        c.second +
        "` | " +
        [
          c.areas,
          c.ticks,
          c.points,
          c.verified + "/4",
          c.files,
          c.baseline.files,
        ].join(" | ") +
        " |",
    ),
    "",
    "## 核心动作",
    "",
    "1. 使用原项目中的真实分段控件，录制连续切换，逐帧检查变化、半速回放并添加帧批注。导入实际截图、由本次操作录制得到的 MP4，以及同项目另一路由。核对画面非空和真实变化。用新候选再做正反两次拖选，检查主指针的相对移动方向。",
    "2. 从参考分析匹配组件、动效词条和设计规则，真实 Codex 生成源码。补动效分别在两项目完成。用交互候选的往返录屏再次创作，Fieldnotes 验复刻，Moyag OS 验优化。三种模式均实测了拖选。指针坐标补充前的模型调用以像素变化、操作时间、页面测量及说明为依据，新录制另有指针数据。模型未接收原始图像。",
    "3. 为已验证的候选记录依据，实测采纳、放弃、修改、删除、停用和重启恢复。核对后续模型请求清单只带入启用项，核对组件与规则上的引用。预检失败自动记录并默认停用。",
    "4. 在两页上预览同一主题，导出 CSS 与规范包，检查 Design.md、Rules.md 和 .agents/skills/ui-lab-design/SKILL.md 入列。以锁定标题为反例，实测主题冲突被阻止。正常版本执行 Git 差异检查、1280×800 与 1440×900 的普通和减弱动态复核，写回后直接访问第二页，并拖选验证主页面。检查新增文件及原文件的 SHA-256，撤销后核对干净基线和工作树数量。",
    "5. 重启并打开历史主题候选，再抽三套，预览时把圆角调到 19px，核对原生视图 ID 不变。返回后恢复原主题 13px。切换经验启用状态并读取本机规范草稿验证自动更新。另在 1280 与 1920 窗口测量原生视图与工作台边界。",
    ...cases.flatMap((c) => [
      "",
      "## " + c.name,
      "",
      "双击同目录 `" +
        c.profile.script +
        "` 后，选择项目，从「版本树」打开 " +
        c.profile.version +
        " 复查写回的主题候选。打开「设计台 → 逐帧」查看往返轨迹。验收入口与日常配置相互独立。",
      "",
      c.motion + "。锁定拦截记录为「" + c.lock + "」。",
      "",
      ...c.jobs.map(
        (v) =>
          "- " +
          v.mode +
          " · " +
          v.model +
          "，分析 " +
          v.analysis +
          " tokens，生成 " +
          v.source +
          " tokens。关联 " +
          v.refs.join("、") +
          " 和 " +
          v.rules.join("、") +
          "。",
      ),
      "",
      "写回事务 `" +
        c.transaction +
        "`。撤销后 Git 干净，工作树数量为 1。跟踪文件摘要 `" +
        c.baseline.digest +
        "`。",
      "",
      "[当次项目规范包](<" + c.documents + ">)",
      "",
      c.links
        .map((link) => "[" + link.label + "](" + link.file + ")")
        .join(" · "),
    ]),
    "",
    "## 范围与已处理的问题",
    "",
    "- 首轮 React 启动顺序错误、本机网页采集白屏、缩放录屏留白及已有主题覆盖预览的问题都在原路径复测。Fieldnotes 另有一次模型生成触及受限标识符而被拦截，以及一次连接等待超时。保留早期失败证据，修正生成约束和连接检查后使用真实响应重新验收。",
    "- Moyag OS 只操作登录方式和公开隐私政策页。未登录、未提交业务表单，未测试登录后页面。未把修改写到业务仓库原件。网页参考验证了两个项目的受控本机路由，未验公网第三方页面。",
    "- 录屏与浏览器事件为采样，不等同于硬件逐帧性能测试。公共网页受同源与只读约束，素材分析根据离线特征推断，不保证还原任意网页或视频的全部视觉语义。图标只调整已有描边 SVG。主题在可识别的 Vite 和 Next.js 公共样式入口实测。主题和规范作为整版恢复。",
    "- 本机自动维护草稿，宿主落盘仍需在桌面端审查并确认。没有在用户实际已有自定义 Skill 上做覆盖测试。验收文件、模型记录和画面仅限本机复查。",
  ].join("\n") + "\n";
fs.writeFileSync(root + "/验收.md", report);
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const html = `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>设计台 · UI Lab 验收</title>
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
<header><strong>UI Lab　/　桌面实测</strong><small>2026.12.27　macOS　·　Electron ${esc(electron)}</small></header>
<h1>从交互参考到项目规范</h1>
<p class="copy note">从真实网页记录拖选，查看逐帧测量、Codex 创作、跨页面主题和规范写回。以下画面来自本机独立前端快照。选择步骤查看原始实拍，点击图片可查看大图。</p>
<nav aria-label="项目">${cases.map((c, i) => '<button aria-pressed="' + (i === 0) + '">' + esc(c.name) + "　" + esc(c.route) + "</button>").join("")}</nav>
${cases
  .map(
    (c, index) => `<section ${index ? "hidden" : ""}>
<div class="bar"><p>${esc(c.motion)}。</p><span class="ok">${c.verified}/4 复核通过　·　${c.files} 个文件写回后已撤销</span></div>
<div class="stage"><aside aria-label="实拍步骤">${c.pictures.map((x, k) => '<button data-file="' + esc(x.file) + '" aria-pressed="' + (k === 0) + '">' + esc(x.label) + "</button>").join("")}</aside>
<figure><a href="${esc(c.pictures[0].file)}"><img alt="${esc(c.name)} 动效走查" src="${esc(c.pictures[0].file)}"></a></figure></div>
<div class="pills"><span class="note">录制 ${c.areas} 个变化帧　·　真实写回后核对 ${c.baseline.files} 个受跟踪文件</span>
<a href="${esc(c.links[0].file)}">查看动效与参考录屏 ↗</a><a href="${esc(c.links[1].file)}">查看规范写回与回滚录屏 ↗</a></div>
<h2>本次验证</h2>
<div class="cols">${c.imported.map((v) => "<article><small>" + esc(v.kind) + "</small><b>" + esc(v.name) + "</b><code>" + esc(v.selector) + "</code></article>").join("")}</div>
<p class="note">锁定标题后生成全局主题，桌面端在预检时阻止了冲突的变更。正常复核覆盖 1280 与 1440 宽度、普通与减弱动态。</p>
<div class="actions">${c.links
      .slice(2)
      .map((a) => '<a href="' + esc(a.file) + '">' + esc(a.label) + "</a>")
      .join("")}</div>
</section>`,
  )
  .join("")}
<div class="foot note">验收使用独立配置，Moyag OS 限登录前页面。帧采样反映本机此次操作，不单独作为性能结论。 <a href="验收.md">完整范围与过程</a>　<a href="summary.json">核验摘要</a>　<a href="package.log">打包日志</a></div>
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
      if (title.label === "指针轨迹") {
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
