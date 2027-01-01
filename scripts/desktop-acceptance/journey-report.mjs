import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { hosts } from "./session.mjs";
import { snapshot, write } from "./receipts.mjs";
const root = "reports/journey-2026-12-28";
const read = (dir, file) =>
  JSON.parse(fs.readFileSync(path.join(root, dir, file), "utf8"));
const rows = fs
  .readdirSync(root)
  .filter((d) => fs.existsSync(path.join(root, d, "report.json")))
  .sort()
  .map((dir) => ({ dir, ...read(dir, "report.json") }));
const shortcuts = read(".", "shortcuts.json");
const asset = (record, key) => {
  const file = path.join(record.dir, key);
  assert.ok(fs.statSync(path.join(root, file)).size > 10, file);
  return file;
};
function verified(r) {
  const data = read(r.dir, "receipt/verdict.json");
  assert.equal(data.stage, "verified");
  for (const width of [1280, 1440])
    for (const mode of ["reduce", "no-preference"])
      assert.ok(
        data.checks.some(
          (c) => c.width === width && c.mode === mode && c.issues.length === 0,
        ),
      );
  assert.equal(data.checks.length, 4);
  return data.checks.length;
}
function media(file) {
  const info = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "stream=codec_type,nb_frames,duration",
        "-of",
        "json",
        path.join(root, file),
      ],
      { encoding: "utf8" },
    ),
  );
  assert.ok(
    info.streams.some(
      (st) => st.codec_type === "video" && Number(st.nb_frames) > 0,
    ),
  );
  return info.streams[0].duration;
}
const cases = hosts.map((host, i) => {
  const profile = shortcuts.find((s) => s.project === host.id);
  const baseline = snapshot(host);
  assert.ok(baseline.clean && baseline.trees === 1);
  const last = (mode, test = () => true) => {
    const row = rows.findLast(
      (r) =>
        r.name === host.id && r.mode === mode && r.ok && r.packaged && test(r),
    );
    assert.ok(row, host.id + " 缺少 " + mode);
    assert.deepEqual(row.errors, []);
    assert.equal(row.final.trees, 1);
    assert.deepEqual(row.original, baseline);
    return row;
  };
  const nav = last("nav"),
    one = last("first"),
    apply = last("apply", (r) => r.origin === one.candidate),
    two = last("iterate", (r) => r.b === one.candidate),
    finish = last("finish", (r) => r.reopened === two.candidate),
    align = last("align", (r) => r.aligned === profile.id),
    structure = last("structure");
  for (const row of [nav, one, finish, align, structure])
    assert.deepEqual(row.final, baseline);
  assert.equal(one.choices.length, 3);
  assert.equal(new Set(one.choices).size, 3);
  assert.equal(one.b, one.choices[1]);
  assert.equal(one.c, one.choices[2]);
  assert.notEqual(one.parent, one.cKey);
  assert.equal(one.frame.version, one.b);
  assert.equal(one.selected.length, 2);
  assert.equal(one.context.route, finish.context.route);
  assert.notEqual(one.context.edition, one.parent);
  assert.deepEqual(one.preserved, one.base);
  for (const row of [one, nav]) {
    assert.ok(row.compared.every((s) => s.selected === 2 && s.width === 1440));
    assert.ok(row.reverse.every((s) => s.selected === 1));
    if (!i) {
      assert.ok(row.compared.every((s) => s.rows === 85));
      assert.equal(row.scrolled[0].scroll, row.scrolled[1].scroll);
    }
  }
  if (!i) assert.ok(nav.identity?.key.includes(nav.identity.originalLink));
  const jobs = [one, two, structure].map((row) => {
    const key = fs.existsSync(path.join(root, row.dir, "retry/A/run.json"))
      ? "retry"
      : "batch";
    const request = read(row.dir, key + "/A/manifest.json"),
      run = read(row.dir, key + "/A/run.json");
    assert.ok(run.threadId && run.turnId && run.tokens > 0);
    assert.equal(row.candidate, request.id);
    assert.equal(row.parent, request.feedback.parent);
    assert.equal(request.parent, row.b);
    assert.deepEqual(
      request.feedback.rows.map((p) => p.id).sort(),
      [...row.selected].sort(),
    );
    if (row === one) {
      assert.ok(!JSON.stringify(request).includes(one.omitted));
      assert.ok(
        request.feedback.rows.some(
          (r) => r.replies.length > 0 && r.purpose === "样式",
        ),
      );
    }
    if (row !== structure) {
      assert.ok(
        request.feedback.rows.some(
          (r) => r.purpose === "交互" && r.evidence?.clip === row.frame.id,
        ),
      );
      assert.ok(row.approved.some((r) => !!r.verifiedAction));
      assert.ok(request.protected.length);
    }
    assert.ok(row.approved.every((p) => p.status === "已解决"));
    return {
      label: row.mode,
      version: row.candidate,
      model: run.model,
      tokens: run.tokens,
      manifest: asset(row, key + "/A/manifest.json"),
      run: asset(row, key + "/A/run.json"),
    };
  });
  assert.equal(structure.inserted.pad, "4px");
  assert.equal(structure.inserted.font, "600");
  assert.equal(apply.writtenVersion, one.candidate);
  assert.equal(two.writtenVersion, two.candidate);
  const snap1 = read(apply.dir, "written/transaction.json"),
    snap2 = read(two.dir, "written/transaction.json");
  assert.equal(snap1.head, baseline.head);
  assert.equal(snap2.head, baseline.head);
  assert.equal(snap1.version, one.candidate);
  assert.equal(snap2.version, two.candidate);
  assert.equal(snap2.revision, read(two.dir, "batch/A/manifest.json").revision);
  assert.equal(two.files.length, 2);
  for (const row of [apply, two]) {
    assert.ok(row.written.every((v) => v.actual === v.expected));
    assert.equal(row.transaction, read(row.dir, "written/transaction.json").id);
  }
  const neg = read(apply.dir, "receipt/negative.json");
  assert.ok(neg.verdict === "blocked" && neg.error.includes("锁定部件"));
  assert.equal(align.parent, two.candidate);
  assert.equal(align.verifiedFiles, apply.files.length);
  assert.deepEqual(
    finish.rollback.map((v) => v.id),
    [two.transaction, apply.transaction],
  );
  assert.equal(finish.rollback[0].restored, one.candidate);
  for (const n of [1, 2])
    assert.ok(
      read(finish.dir, "rollback-" + n + ".json").files.every(
        (f) => f.before === f.actual,
      ),
    );
  for (const k of [two.keys, two.appliedKeyboard, finish.keys, align.keys])
    assert.ok(k?.home === 1 && k.end === k.count && k.count === (i ? 2 : 7));
  for (const p of [
    one.drag,
    one.reversed,
    apply.appliedDrag,
    two.reopenedDrag,
    two.drag,
    two.appliedDrag,
    finish.drag,
    finish.firstDrag,
    align.drag,
    profile.gesture,
  ]) {
    assert.equal(p.keyboardConfirmation, false);
    assert.notEqual(p.before, p.after);
    if (!i) assert.notEqual(p.beforeCount, p.afterCount);
  }
  const pass = verified(apply) + verified(two);
  verified(align);
  verified(structure);
  const pictures = [
    ["选中 B", one, "choice-B"],
    ["并排同状态", one, "paired"],
    ...(!i
      ? [
          ["筛选后目标缺失", nav, "missing"],
          ["恢复同一条", nav, "found"],
        ]
      : []),
    ["跨页评论", one, "child-comments"],
    ["子页设计范围", one, "child-scope"],
    ["返回 B", one, "back"],
    ["动作录制", one, "frame"],
    ["帧转走查", one, "linked"],
    ["本机评审", one, "sharing"],
    ["独立访客", one, "visitor"],
    ["切 C 核对隔离", one, "C-isolated"],
    ["选两条提交", one, "brief"],
    ["交互实测", one, "interactive"],
    ["逐条复查", one, "approved"],
    ["首轮差异", apply, "receipt/diff"],
    ["锁定拦截", apply, "receipt/blocked"],
    ["首轮验证", apply, "receipt/verified"],
    ["首轮落盘", apply, "applied-drag"],
    ["重开项目", two, "reopened-drag"],
    ["同部件续做", two, "brief"],
    ["键盘 End", two, "key-end"],
    ["第二轮差异", two, "receipt/diff"],
    ["第二轮验证", two, "receipt/verified"],
    ["二次写回", two, "applied-drag"],
    ["重启复验", finish, "cold-final"],
    ["撤到首轮", finish, "undo-2"],
    ["恢复基线", finish, "undo-1"],
    ["历史对齐", align, "history"],
    ["重建结果", align, "rebuilt"],
    ["持续分支", align, "tree"],
    ["结构修改", structure, "structure"],
  ].map(([label, r, key]) => ({ label, file: asset(r, key + ".png") }));
  const links = [
    ["选版与混合批改录屏", one, "workflow.mp4"],
    ["连续修改录屏", two, "workflow.mp4"],
    ["首轮写回录屏", apply, "workflow.mp4"],
    ["重启与逐轮撤销", finish, "workflow.mp4"],
    ["对齐录屏", align, "workflow.mp4"],
    ["定位和联动录屏", nav, "workflow.mp4"],
    ["结构录屏", structure, "workflow.mp4"],
    ["选区验证", nav, "report.json"],
    ["原始意见", one, "walkthrough.md"],
    ["首轮清单", one, "batch/A/manifest.json"],
    ["混合任务", one, "report.json"],
    ["写回证据", apply, "report.json"],
    ["首轮差异", apply, "receipt/source.diff"],
    ["第二轮清单", two, "batch/A/manifest.json"],
    ["键盘与拖选", two, "report.json"],
    ["增量差异", two, "receipt/source.diff"],
    ["首轮事务", apply, "written/transaction.json"],
    ["第二轮事务", two, "written/transaction.json"],
    ["撤销摘要", finish, "report.json"],
    ["对齐明细", align, "report.json"],
    ["结构差异", structure, "receipt/source.diff"],
  ].map(([label, r, key]) => {
    const file = asset(r, key);
    return {
      label,
      file,
      seconds: file.endsWith(".mp4") ? media(file) : undefined,
    };
  });
  return {
    name: host.id,
    route: host.route,
    baseline,
    profile,
    second: one.context.route,
    areas: one.context.areas.length,
    kind: one.context.kind,
    lock: neg.error,
    jobs,
    files: apply.files.length,
    delta: two.files.length,
    verified: pass,
    points: one.frame.frames,
    at: one.frame.at,
    transaction: apply.transaction,
    next: two.transaction,
    b: one.b,
    c: one.c,
    selected: one.selected,
    excluded: one.omitted,
    imported: [
      {
        kind: "首轮 · " + profile.first,
        name: apply.files.length + " 个文件",
        selector: "拖选反馈与文字样式",
      },
      {
        kind: "第二轮 · " + profile.second,
        name: two.files.length + " 个增量文件",
        selector: "保留拖选，新增 Home 和 End",
      },
      {
        kind: "已对齐 · " + profile.version,
        name: align.verifiedFiles + " 个文件摘要一致",
        selector: "重新打开无需生成",
      },
    ],
    pictures,
    links,
    motion: i
      ? "登录方式 1 → 2 → 1　·　没有提交表单"
      : "知识列表 156 → 85 → 156 条　·　筛掉原卡时暂停定位",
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
    "# UI Lab 桌面版 · 第四阶段双项目验收",
    "",
    "2026-12-28　macOS　Electron " +
      electron +
      "　[实拍与分段录屏](index.html) · [自动核对摘要](summary.json) · [启动入口验证](shortcuts.json) · [打包日志](package.log)",
    "",
    "验收使用独立配置和已登记的 Fieldnotes、Moyag OS 真实前端快照。操作经过打包版 Electron、Chrome 访客、本机 Codex、Git 隔离工作树和宿主文件事务。两轮实际修改之间没有 Git 提交。每次写回后关闭应用，后续从新进程重新挂载，录屏按阶段保存。没有测试夹具、模拟响应或预制模型结果。",
    "",
    "| 项目 | B 版 → 首轮 → 二轮 → 对齐 | 首轮文件 | 二轮增量 | 写回前复核 | 完成撤销的跟踪文件 |",
    "|---|---|---:|---:|---:|---:|",
    ...cases.map(
      (c) =>
        "| " +
        c.name +
        " | " +
        [
          c.profile.base,
          c.profile.first,
          c.profile.second,
          c.profile.version,
        ].join(" → ") +
        " | " +
        c.files +
        " | " +
        c.delta +
        " | " +
        c.verified +
        "/8 | " +
        c.baseline.files +
        " |",
    ),
    "",
    "## 从头到尾的任务",
    "",
    "1. 从正常项目入口挂载，Fieldnotes 在首卡标题留评。分类切换后标记原对象不可用，恢复筛选后回到原链接。两项目分别切换非敏感选项，打开同宽比较。从对照侧切回第一项，检查两侧状态，Fieldnotes 另验滚动位置。",
    "2. 各抽三版，选择 B，进入子页，直接打开评论和设计范围。返回后检查同一 B 和同一批三张候选。Moyag OS 隐私政策页只映射出一处，按单区方式处理。",
    "3. 在 B 上锁定标题，拾取分段组，录制并加帧批注，要求拖动松手即切换。另加文字样式要求。在本机 Chrome 访客页补充字重 600，第三条讨论不提交。切 C 核对评论隔离再回 B，只选前两条。核对实际请求的版本、评论 ID、帧、回复与排除项。",
    "4. 预检通过后核对字号 18px、颜色 #18324a、字重 600 和 B 的布局标记。完成正反两次真实拖选，逐条复查后留用。重启打开同一候选，核对已处理的两条意见。只在独立验证页有意修改锁定标题颜色，检查确认写回不可用，未替换浏览器或模型接口。恢复后审查两档宽度、两种动效偏好，实际写回并在新页面复验。",
    "5. 再次启动，在保留首轮结果的情况下，给同一个控件增加 Home、End。验证两轮的父子关系和锁定项、键盘首尾跳转和拖选功能，核对第二轮只有两个文件变化。完成二次写回并重启。再经子页返回，先撤销第二轮，核对首轮全部文件摘要并实际拖选。再撤销第一轮，核对跟踪文件总摘要、Git 状态与工作树数量。",
    "6. 从完全撤销后的项目选择二轮历史版，创建独立对齐候选。逐文件核对与两笔事务合成后的内容一致，再验证键盘、拖选、四组页面检查。通过本次交付的 .command 重新打开留用版，核验同一版本 ID、零新增模型用量和真实操作。",
    "7. 另用独立配置分别验证纯结构修改。要求给原文或动态表达式增加一个 span 子元素，检查真实 DOM、4px 内边距、字重 600 及筛选切换，审查源码与四组页面结果。该项只形成候选，未增加宿主写回事务。",
    ...cases.flatMap((c) => [
      "",
      "## " + c.name,
      "",
      "路由 `" +
        c.route +
        "` → `" +
        c.second +
        "` → `" +
        c.route +
        "`。" +
        c.motion +
        "。锁定拦截为「" +
        c.lock +
        "」。",
      "",
      "双击同目录 `" +
        c.profile.script +
        "`，进入对应项目并点「重开留用版」，或从版本树打开 " +
        c.profile.version +
        "。已对齐到最初干净基线。实际查看并操作候选无需再次请求模型，点击确认写回才会修改快照。",
      "",
      "B 版 `" + c.b + "`，C 版 `" + c.c + "`。",
      "",
      ...c.jobs.map(
        (j, i) =>
          "- " +
          ["首轮混合批改", "二轮交互迭代", "独立结构检查"][i] +
          " · " +
          j.model +
          " · " +
          j.tokens +
          " tokens · [请求清单](" +
          j.manifest +
          ") · [真实运行](" +
          j.run +
          ")",
      ),
      "",
      "两轮事务 `" +
        c.transaction +
        "`、`" +
        c.next +
        "`。清理后工作树数量为 " +
        c.baseline.trees +
        "，SHA-256 汇总 `" +
        c.baseline.digest +
        "`。",
      "",
      c.links.map((l) => "[" + l.label + "](" + l.file + ")").join(" · "),
    ]),
    "",
    "## 证据范围与调试记录",
    "",
    "- 早期评审脚本误用了尚未完成的剪贴板调用和旧画布位置。修正后重新采集。并发启动两组三版及录屏时，Fieldnotes 发生浏览器初始化超时，部分重试仍然失败。同版本单独复测三版用约 23 秒通过。随后改为高负载下错开冷启动，并统一超时重连。没有把失败目录合算为通过，也未证明极端并发场景都能通过。",
    "- Moyag OS 首轮录像编码并完成解码后，录屏清理时遇到迟到的截图文件，目录未删空。保留该次实拍和原始报告，并检查可读性。后续清理只删除空目录。Moyag OS 第二轮脚本在挂载过渡态曾读到深度 0，待稳定后实际断言为 2，重启也复核了两笔事务 ID 与逐层还原。后续调整了就绪信号和读取时序。",
    "- 应用随验收过程逐步重建。历史对齐、独立结构和快捷入口分开执行。完整链路按每个项目的真实候选和事务关联，分段证据不代表真人首次使用测试。",
    "- 本机访客共享脱敏定格画面，没有真人异机实时操控。登录后页面另列。未输入凭据或提交表单。窗口状态联动仅覆盖可识别的非敏感控件，不复制输入内容。非标准弹窗、复杂虚拟滚动、跨 Git 提交的冲突解决和无稳定标识的动态实例仍需按项目复查。脚本复核不替代人工设计判断。",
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
<title>跨页设计与连续写回 · UI Lab 验收</title>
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
<header><strong>UI Lab　/　桌面实测</strong><small>2026.12.28　macOS　·　Electron ${esc(electron)}</small></header>
<h1>从一条走查意见到两轮写回</h1>
<p class="copy note">选 B、进子页再返回，把一条帧批注和一条样式意见交给 Codex。首轮写回后继续修改同一部件，最后逐轮撤销并对齐历史。以下画面来自本机独立前端快照。选择步骤查看原始实拍，点击图片可查看大图。</p>
<nav aria-label="项目">${cases.map((c, i) => '<button aria-pressed="' + (i === 0) + '">' + esc(c.name) + "　" + esc(c.route) + "</button>").join("")}</nav>
${cases
  .map(
    (c, index) => `<section ${index ? "hidden" : ""}>
<div class="bar"><p>${esc(c.motion)}。</p><span class="ok">${c.verified}/8 页面复核通过　·　两轮均已撤销</span></div>
<div class="stage"><aside aria-label="实拍步骤">${c.pictures.map((x, k) => '<button data-file="' + esc(x.file) + '" aria-pressed="' + (k === 0) + '">' + esc(x.label) + "</button>").join("")}</aside>
<figure><a href="${esc(c.pictures[0].file)}"><img alt="${esc(c.name)} 选中 B" src="${esc(c.pictures[0].file)}"></a></figure></div>
<div class="pills"><span class="note">子页识别 ${c.areas} 个可编辑区域　·　真实写回后核对 ${c.baseline.files} 个受跟踪文件</span>
<a href="${esc(c.links[0].file)}">查看选版与批改录屏 ↗</a><a href="${esc(c.links[1].file)}">查看连续修改录屏 ↗</a></div>
<h2>同一需求的版本记录</h2>
<div class="cols">${c.imported.map((v) => "<article><small>" + esc(v.kind) + "</small><b>" + esc(v.name) + "</b><code>" + esc(v.selector) + "</code></article>").join("")}</div>
<p class="note">从 ${esc(c.profile.base)} 开始，首轮核对拖选和样式，第二轮新增键盘跳转。改动验证页里的锁定标题后，桌面端阻止了写回。正常复核覆盖 1280 与 1440 宽度、普通与减弱动态。</p>
<div class="actions">${c.links
      .slice(2)
      .map((a) => '<a href="' + esc(a.file) + '">' + esc(a.label) + "</a>")
      .join("")}</div>
</section>`,
  )
  .join("")}
<div class="foot note">验收使用独立配置，Moyag OS 限登录前页面。按钮可打开分段录屏、实际清单与差异。脚本操作的是打包版应用，协作使用本机 Chrome 访客窗口。 <a href="验收.md">完整范围与过程</a>　<a href="summary.json">核验摘要</a>　<a href="package.log">打包日志</a></div>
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
      if (title.label === "帧转走查") {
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
