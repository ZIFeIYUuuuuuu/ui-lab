import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const dir = path.resolve("reports/scan-2026-12-31");
const file = (name) => path.join(dir, name);
const summary = JSON.parse(fs.readFileSync(file("summary.json")));
const data = summary.hosts;
const md = [
  "# UI Lab 第六阶段 · 桌面端实测记录",
  "",
  "2026-12-31　·　macOS 本机打包版　·　仅本地验收，未推送",
  "",
  "[交互证据页](index.html) · [汇总数据](summary.json) · [功能说明](../../docs/desktop-project-scan.md) · [打包日志](package.log)",
  "",
  "## 完成范围",
  "",
  "1. 只读扫描已挂载项目，显示覆盖数、依赖、组件接口、引用点、页面入口和设计变量。切换候选时使用该候选的工作树，重新扫描可更新证据。",
  "2. 结合 JSX、CSS 与页面结构，支持原有拾取器、⌥ 点选和右键菜单。区分按钮、互斥选项、工具栏、卡片、列表、弹窗和抽屉。实际点击和状态变化按匿名计数呈现，不采集输入内容。",
  "3. 逐项核对所有 11 份交互配方的 14 项条件，区分通过、不通过、未知和不适用。角色、事件、状态、槽位、业务边界、锁定、响应式空间、键盘、减弱动态、技术与许可先于排序。通过只代表满足前置条件。",
  "4. 将证据用于选用依据、组件对照、AI 诊断、参考分析、Skill 和候选生成。真实页面的原有回调、作用域、保护项、写回审查和撤销仍独立核对。",
  "5. 在 Diff 和版本树保留设计决策记录、排除原因、影响路径、快照版本与需人工复核项。跨页引用是静态推断，不替代逐页操作。",
  "",
  "## 扫描与主流程",
  "",
  "| 项目 | 范围内已解析文件 | 组件定义 | 路由入口与线索 | 静态文件关系 | CSS 变量声明 | 依赖 | 还原跟踪文件 |",
  "|---|---:|---:|---:|---:|---:|---:|---:|",
  ...data.map(
    (r) =>
      "| " +
      [
        r.name,
        r.counts.parsed + " / " + r.counts.eligible,
        r.counts.definitions,
        r.counts.paths,
        r.counts.links,
        r.counts.tokens,
        r.counts.dependencies,
        r.hostFiles,
      ].join(" | ") +
      " |",
  ),
  "",
  "Fieldnotes 的统计包含项目自带的知识案例。根路由与哈希首页均被登记，所以入口数不能直接当作独立页面数。Moyag OS 的 scoring-format.ts 被既有内容保护拦截，结果标明部分完成。受保护路径、业务后端和依赖目录未计入分母。",
  "",
  "## 实测证据",
];
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const link = (p, t) => {
  assert(fs.existsSync(file(p)), p);
  return '<a href="' + encodeURI(p) + '">' + esc(t) + "</a>";
};
const panels = data.map((r, i) => {
  const a = r.folder + "/",
    b = r.restart + "/",
    c = r.controls + "/",
    j = r.journey + "/",
    k = r.roles + "/",
    q = r.fresh + "/";
  const note = i
    ? "切换登录方式后，页面的密码控件随选择显示或隐藏。只核对结构和数量，没有填写或读取字段值。"
    : "从第一项拖到第二项，松手后列表从 " +
      r.flow.beforeCount +
      " 条切换到 " +
      r.flow.afterCount +
      " 条。";
  const bound = i
    ? "两个同级按钮分别追到 LoginForm。页眉文字与 --lg-muted 可对照。隐私政策页标题依靠路由和标签推断，标为中置信度。"
    : "列表中一张卡片包含两个独立链接。实测拒绝整卡接管，允许按列表整体查看可选方案。源码折行和复制属于独立操作，工具栏不允许共享选区。";
  const pairs = [
    [q + "dashboard.png", "项目扫描"],
    [q + "definition.png", "组件定义"],
    [q + "routes.png", "路由"],
    [q + "tokens.png", "设计变量"],
    [q + "dependencies.png", "技术栈"],
    [q + "option.png", "⌥ 点选"],
    [q + "match.png", "兼容性"],
    [q + "lock-rejection.png", "锁定拦截"],
    [k + (i ? "caption" : "card") + ".png", i ? "页眉文字" : "嵌套卡片"],
    [k + (i ? "legal" : "toolbar") + ".png", i ? "跨页定位" : "独立工具栏"],
    [a + "paired.png", "三版比较"],
    [a + "candidate-scan.png", "候选扫描"],
    [a + "blocked.png", "破坏锁定"],
    [a + "applied-drag.png", "写回实操"],
    [b + "history.png", "重启记录"],
    [b + "diagnosis.png", "AI 诊断"],
    [b + "tuned.png", "微调"],
    [c + "selection-reduce.png", "减弱动态"],
    [j + "approved.png", "逐条复查"],
  ];
  md.push(
    "",
    "### " + r.name,
    "",
    "已定位到 " +
      r.owner +
      "，原始定义在 " +
      r.definition.file +
      " 第 " +
      r.definition.line +
      " 行。切至 B 候选后，同一选区的源码位置为第 " +
      r.candidate.line +
      " 行。候选扫描摘要与原项目不同，撤销后恢复为初始摘要。" +
      note,
    "",
    bound,
    "",
    "- [扫描清单](" +
      a +
      "project.json) · [实际拾取](" +
      q +
      "option.json) · [11 份判断](" +
      q +
      "selection-scan.json) · [动效锁拒绝](" +
      q +
      "lock-rejection.json) · [语义边界](" +
      k +
      "roles.json)",
    "- [配方对照](" +
      q +
      "match.png) · [隔离候选](" +
      a +
      "candidate-scan.json) · [复原摘要](" +
      a +
      "restored-scan.json) · [决策原件](" +
      a +
      "决策记录.md)",
    "- [并排实拍](" +
      a +
      "paired.png) · [B 版请求清单](" +
      a +
      "B/manifest.json) · [Diff](" +
      a +
      "source.diff) · [负向拦截](" +
      a +
      "negative.json) · [复核](" +
      a +
      "verdict.json) · [写回与撤销](" +
      a +
      "hashes.json) · [录像](" +
      a +
      "workflow.mp4)",
    "- [AI 诊断回合](" +
      b +
      "diagnosis-receipt.json)覆盖 " +
      r.diagnosis +
      " 个控件。[继续设计](" +
      b +
      "result.json)使用 " +
      r.clipFrames +
      " 帧真实操作做参考。微调后的第二部件实测 18px、rgb(24, 50, 74)，原部件仍支持双向拖选。",
    "- [重开与操作](" +
      c +
      "result.json)验证保留版本无须再次请求模型。普通和减弱动态分别测试 Enter、空格、点击、正反向拖选，减弱动态时按钮过渡为 0 秒且静态选中提示保留。",
    "- [跨页检查](" +
      j +
      "report.json)从 " +
      r.route +
      " 前往 " +
      r.other +
      " 再返回。由本机 Chromium 来宾参与走查，选择一条交互和一条样式意见批量交给真实 Codex，另留一条未选。复核正反拖选、字号、字色和字重。[操作录像](" +
      j +
      "workflow.mp4)",
    "- 写回 " +
      r.changed.length +
      " 个文件。事务 " +
      r.transaction +
      "。撤销后 " +
      r.hostFiles +
      " 个跟踪文件的整体摘要为 " +
      r.restored +
      "。",
  );
  if (r.contrast)
    md.push(
      "- 补充微调的页眉文字位于渐变背景，自动对比度为未知。根据四张真实截图中文字主色和上、下邻近背景像素补测，最低约 " +
        r.contrast.toFixed(2) +
        "∶1，仅适用于该位置。[原始记录](" +
        b +
        "verdict.json) · [截图采样](" +
        b +
        "gradient-check.json)",
    );
  md.push(
    "",
    "| 候选 | 真实模型回合 | 证据 |",
    "|---|---|---|",
    ...r.choices.map(
      (z, index) =>
        "| " +
        z.name +
        " | " +
        z.turn +
        " | [生成记录](" +
        a +
        String.fromCharCode(65 + index) +
        "/run.json) |",
    ),
  );
  const links = [
    [a + "project.json", "扫描清单"],
    [q + "selection-scan.json", "配方判断"],
    [k + "roles.json", "语义边界"],
    [a + "B/manifest.json", "候选清单"],
    [a + "decision.json", "版本决策"],
    [a + "source.diff", "Diff"],
    [a + "hashes.json", "写回校验"],
    [a + "workflow.mp4", "写回录像"],
    [b + "result.json", "微调续作"],
    [c + "result.json", "键盘拖选"],
    [j + "report.json", "跨页走查"],
    [j + "workflow.mp4", "走查录像"],
  ];
  for (const [src] of pairs) assert(fs.existsSync(file(src)), src);
  return (
    "<section><small>" +
    esc(r.route) +
    "　·　" +
    esc(r.owner) +
    "</small><h2>" +
    esc(r.name) +
    '</h2><div class="stat">' +
    [
      ["解析文件", r.counts.parsed + " / " + r.counts.eligible],
      ["组件定义", r.counts.definitions],
      ["路由线索", r.counts.paths],
      ["变量声明", r.counts.tokens],
      ["已还原文件", r.hostFiles],
    ]
      .map(([key, n]) => "<div><strong>" + n + "</strong>" + key + "</div>")
      .join("") +
    "</div><p>" +
    note +
    " " +
    bound +
    "</p><nav>" +
    pairs
      .map(
        ([src, label], idx) =>
          '<button aria-pressed="' +
          (idx === 0) +
          '" data-img="' +
          src +
          '">' +
          label +
          "</button>",
      )
      .join("") +
    '</nav><a class="image" href="' +
    pairs[0][0] +
    '"><img alt="项目扫描" src="' +
    pairs[0][0] +
    '"></a><footer>' +
    links.map(([src, t]) => link(src, t)).join("") +
    "</footer></section>"
  );
});
md.push(
  "",
  "## 回归与限制",
  "",
  "严格类型检查、17 个交互来源摘要、macOS 打包和本机签名核对通过。16 个快速交互在两种动态模式共完成 [32 项真实操作](" +
    summary.quick +
    "/actions.json)，弹性拖选走源码轨。主流程由应用按 1280 和 1440 两档宽度、普通与减弱动态执行四组复核。先故意改变锁定标题的样式，确认自动拦截，再恢复并重新验证。",
  "",
  "本轮主流程和补充回归使用同一工作树中的分步打包版本。主要写回在前，后续收紧子按钮回调归属、补充同类控件序号和诊断依据，在新包重走选区、锁定、重开与操作验证。两次真实写回仅针对选定的 B 版，补充微调与评论批改在隔离候选上复验。记录中的采纳为验收操作，不是用户审批。",
  "",
  "初次工具栏检查按类名查找父级，实际 DOM 使用父级链。改用已识别的工具栏语义后复验。并行补测时有一次因尚有候选工作树而在启动前停止。候选清理后已用同一入口重跑。早期试跑日志留在本目录，结论按汇总列出的成功运行与还原摘要计算。",
  "",
  "真实前端快照和本机独立浏览器，不含登录后业务、远端协作或真人偏好验证。对话框与抽屉核对了静态定义、接口和调用关系，没有逐个打开工作区弹窗。动效配方通过只代表满足迁移前提，未声称所有 11 个配方在每个项目上逐一实现。未读取用户输入或提交业务表单，未推送代码。",
  "",
  "## 复跑",
  "",
  "在 Projects/ui-lab 内执行。需已有两个干净前端快照、真实本机 Codex 和窗口采集权限。先完成主流程，再使用输出对应的配置名执行后续命令。补充用例按项目依次运行，避免临时工作树干扰基线核对。",
  "",
  "~~~sh",
  "pnpm --filter @ui-lab/desktop pack:mac",
  "codesign --verify 'desktop/dist/UI Lab.app'",
  "export UI_LAB_PACKAGED=1 UI_LAB_BUNDLED_NODE=1",
  ...data.flatMap((r, i) => [
    "node scripts/desktop-acceptance/decision.mjs " + i + " --scan",
    "# 以下配置名改成上一步产生的目录名",
    "node scripts/desktop-acceptance/decision-revisit.mjs " + r.folder,
    "node scripts/desktop-acceptance/decision-controls.mjs " + r.folder,
    "node scripts/desktop-acceptance/journey.mjs " +
      i +
      " first scan-journey-" +
      i,
    "node scripts/desktop-acceptance/scan-roles.mjs " + i,
    "node scripts/desktop-acceptance/decision.mjs " + i + " --scan --read-only",
  ]),
  "node scripts/desktop-acceptance/notes-contrast.mjs reports/scan-2026-12-31/" +
    data[1].restart +
    " --decision",
  "node scripts/desktop-acceptance/electron-actions.mjs --scan",
  "node scripts/desktop-acceptance/scan-report.mjs",
  "node scripts/desktop-acceptance/scan-evidence.mjs",
  "~~~",
  "",
);
fs.writeFileSync(file("验收.md"), md.join("\n"));
const html = [
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>UI Lab · 项目扫描与兼容性验收</title><style>',
  "*{box-sizing:border-box}body{margin:0;background:#f5f6f9;color:#20212a;font:15px/1.65 -apple-system,BlinkMacSystemFont,sans-serif}main{max-width:1190px;margin:auto;padding:48px 34px}a{color:#443abd;text-underline-offset:4px}h1{font-size:35px;line-height:1.25;margin:12px 0}h2{margin:6px 0;font-size:24px}small{color:#5d597e;font-weight:550}section{padding:25px;border:1px solid #dedfe6;border-radius:14px;background:#fff;margin:22px 0}p{max-width:940px;line-height:1.8;color:#454755}nav,footer,.stat{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0}footer{gap:16px;font-size:14px}.stat{gap:0;display:grid;grid-template-columns:repeat(5,1fr);padding:14px 0;border-block:1px solid #eaeaf2}.stat div{display:flex;flex-direction:column;color:#696b78;font-size:13px}.stat strong{font-size:24px;color:#292936;font-weight:580;letter-spacing:-.7px}button{border:none;background:#f3f4f7;color:#353848;font:inherit;padding:6px 12px;border-radius:7px;cursor:pointer}button:hover{box-shadow:inset 0 0 0 1px #9088dc}button[aria-pressed=true]{background:#5040c9;color:white}.image,img{display:block;width:100%}img{border-radius:8px;border:1px solid #e3e5ef}</style><main>",
  "<small>UI LAB　/　06　/　macOS　本机实测</small><h1>从网页选区追到源码，再判断配方能否使用</h1><p>两个真实前端，六个源码候选。两次受控写回均已撤销，2,258 个跟踪文件的摘要全部恢复。以下按项目展示实际操作，可切换截图并打开原始证据。</p><footer>",
  link("验收.md", "完整验收说明"),
  link("summary.json", "核验数据"),
  link("package.log", "构建日志"),
  link(summary.quick + "/actions.json", "32 项快速动作"),
  "</footer>",
  ...panels,
  "<p>范围仅限本机前端快照。Moyag OS 一个文件触发内容保护，扫描标为部分完成。Fieldnotes 定义数包含知识案例。路由是可能的影响范围，未对登录后业务和所有模态窗口逐一操作。</p></main>",
  '<script>document.querySelectorAll("button[data-img]").forEach(b=>b.onclick=()=>{const area=b.closest("section"),img=area.querySelector("img");img.src=img.parentElement.href=b.dataset.img;img.alt=b.textContent;area.querySelectorAll("button").forEach(btn=>btn.setAttribute("aria-pressed",String(btn===b)))})</script></html>',
];
fs.writeFileSync(file("index.html"), html.join("\n"));
