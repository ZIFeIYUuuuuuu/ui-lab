import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const root = path.resolve("reports/quality-2026-12-31");
const file = (p) => path.join(root, p);
const read = (p) => JSON.parse(fs.readFileSync(file(p), "utf8"));
const { rows } = read("summary.json");
const requireFile = (p) => {
  assert(fs.statSync(file(p)).size > 0, p);
  return p;
};
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const link = (p, t) =>
  '<a href="' + encodeURI(requireFile(p)) + '">' + esc(t) + "</a>";
const md = [
  "# 第七阶段 · 独立评审与迭代验收",
  "",
  "2026-12-31 · macOS 打包版 UI Lab · 仅本机，不推送",
  "",
  "[交互证据页](index.html) · [核对结果](summary.json) · [使用与权限说明](../../docs/desktop-quality-loop.md) · [构建日志](package.log)",
  "",
  "## 结论",
  "",
  "两个真实前端快照共完成 5 次看图评审和 3 次自动修正。评审、生成分别使用新建的临时 Codex 线程。相同模型提供服务，评审输入不包含生成者自评。每个自动修正候选都完成 1280、1440 两档宽度与普通、减弱动态两种偏好的四组机械复核。自动流程没有写回项目。",
  "",
  "Fieldnotes 连续两次未达到预期，触发停滞保护并退回前一候选。Moyag OS 一轮后发现选中状态退化，退回原版。两个自动结果均未获得视觉通过结论。各有一条发现被转入对应网页版本，初始勾选数均为 0。",
  "",
  "进一步排查发现整页布局生成器的 inset 只影响横向内边距，也无法准确指定后代选中态。最终改为按独立评审意见调用受约束的局部样式生成器，保留锁、源码审查和双动效检查。用已保存的真实评审文字，从桌面端的单项修正入口执行同一修正函数，复测候选及真实写回。没有超出授权范围再次送图，因此新版自动循环的最终看图结论仍未验证。",
  "",
  "## 项目结果",
  "",
  "| 真实项目 | 评审 / 自动修正 | 保护机制 | 单项修正确认 | 还原跟踪文件 |",
  "|---|---|---|---|---|",
  "| Fieldnotes | 3 / 2 | 连续无改善，回到前一版 | 工具栏上下内边距由 24px 调至 16px | 2,092 |",
  "| Moyag OS 公开登录页 | 2 / 1 | 选中态退化，回到原版 | 浅绿选中面、深绿文字和 2px 底线 | 166 |",
];
const cards = rows.map((r, i) => {
  const a = r.dir + "/",
    f = r.focus + "/",
    l = r.local + "/",
    g = r.gates + "/";
  const run = read(a + "evidence/run.json");
  const last = run.rounds.at(-1),
    first = run.rounds[0];
  const compact = (round) => a + "evidence/" + round.id + "/compact.jpg";
  const desc = i
    ? "首次候选让切换组失去灰色底，选中项更难辨认。自动退回原版。"
    : "第一版略加强了分界，但工具栏留白未缩短。第二版仍无明显改善，自动回到第一版。";
  const change = i
    ? "两种登录方式正反切换后，仅选中项保留底部 2px 内阴影；切换组高度维持 46px。"
    : "工具栏高度由 " +
      r.correction.initial.height.toFixed(2) +
      "px 降至 " +
      r.correction.after.height.toFixed(2) +
      "px，筛选控件与键盘操作保持可用。";
  const tested = change.replace("；", "。");
  md.push(
    "",
    "### " + r.name,
    "",
    desc + " " + tested,
    "",
    "- [冻结简报](" +
      a +
      "evidence/brief.json) · [评审和逐项复验](" +
      a +
      "evidence/评审记录.md) · [画面与版本](" +
      a +
      "evidence/run.json) · [退回后走查](" +
      a +
      "comment.png)",
    "- [单项请求](" +
      f +
      "A/manifest.json) · [实际 Diff](" +
      f +
      "review/source.diff) · [验收动作与尺寸](" +
      f +
      "result.json) · [复核记录](" +
      f +
      "verification.json) · [写回录像](" +
      f +
      "workflow.mp4) · [事务](" +
      f +
      "transaction.json)",
    "- [重启、简报复用与取消](" +
      g +
      "result.json) · [本机只读 MCP](" +
      l +
      "result.json) · [侧栏画面](" +
      l +
      "mcp.png)",
    "- 事务 " +
      r.transaction +
      "。确认写回 " +
      r.files.length +
      " 个文件，撤销后摘要 " +
      r.restored +
      "。",
    "",
    "| 版本 | 评审结论 | 上轮变化 | 评审回合 | 生成回合 |",
    "|---|---|---|---|---|",
    ...run.rounds.map(
      (frame, k) =>
        "| " +
        (k ? "第 " + k + " 轮" : "基线") +
        " | " +
        frame.critique.verdict +
        " | " +
        frame.critique.progress +
        " | [" +
        frame.critique.turn +
        "](" +
        a +
        "evidence/" +
        frame.id +
        "/critic.json) | " +
        (frame.generation
          ? "[" +
            frame.generation.turn +
            "](" +
            a +
            "evidence/attempt-" +
            k +
            "/generation.json)"
          : "无") +
        " |",
    ),
    "",
    "单独验证的局部修正回合为 [" +
      r.correction.turn +
      "](" +
      f +
      "A/run.json)。未把该次文字生成归为新增看图轮次。",
  );
  if (i)
    md.push(
      "",
      "初次单项修正时宿主的 background 简写覆盖了渐变底线。原先的断言还可能把零宽边框的颜色变化当作边线。修复后，按浏览器实际计算的边框或内阴影检查，并核对选中和未选中两种状态。四张复核图分别测出上下两行连续深色像素，见[像素采样](" +
        f +
        "paint-check.json)。首轮提出的主按钮颜色和周围装饰仍未调整。",
    );
  const shots = [
    ["基线", compact(first)],
    ...run.rounds
      .slice(1)
      .map((v, k) => [
        "第 " + (k + 1) + " 轮" + (v.rejected ? " · 退回" : ""),
        compact(v),
      ]),
    ["局部修正 · 仅本机", f + "review/verify/1280-no-preference.png"],
    ["设计简报", a + "brief.png"],
    ["前后对照", a + "pair.png"],
    ["转入走查", a + "comment.png"],
    ["审查差异", f + "diff.png"],
    ["写回", f + "applied.png"],
    ["撤销", f + "restored.png"],
    ["MCP", l + "mcp.png"],
    ["取消任务", g + "cancelled.png"],
  ];
  for (const [, src] of shots) requireFile(src);
  const picked = i ? 2 : 3;
  const marks = run.rounds
    .map(
      (row, j) =>
        "<details><summary>" +
        (j ? "第 " + j + " 轮" : "基线") +
        "　" +
        esc(row.critique.verdict) +
        " · " +
        esc(row.critique.progress) +
        "</summary><p>" +
        esc(row.critique.summary) +
        "</p>" +
        row.critique.issues
          .map(
            (v) =>
              "<p><strong>" +
              esc(v.priority + "　" + v.area + "　" + v.region) +
              "</strong><br>" +
              esc(v.issue) +
              "<br>建议　" +
              esc(v.change) +
              "</p>",
          )
          .join("") +
        link(a + "evidence/" + row.id + "/critic.json", "对应证据与评审回合") +
        "</details>",
    )
    .join("");
  return (
    "<section><header><small>" +
    esc(r.name + "   /   " + r.route) +
    "</small><span>" +
    (i ? "发现退化 · 退回原版" : "连续停滞 · 退回前版") +
    "</span></header><h2>" +
    esc(r.name) +
    "</h2><p>" +
    esc(desc + " " + tested) +
    "</p><nav>" +
    shots
      .map(
        ([label, url], x) =>
          '<button aria-pressed="' +
          (x === picked) +
          '" data-shot="' +
          url +
          '">' +
          esc(label) +
          "</button>",
      )
      .join("") +
    '</nav><div class="pair"><figure><figcaption>基线 · 1280 × 800</figcaption><a href="' +
    shots[0][1] +
    '"><img src="' +
    shots[0][1] +
    '" alt="基线"></a></figure><figure><figcaption>' +
    shots[picked][0] +
    '</figcaption><a href="' +
    shots[picked][1] +
    '"><img src="' +
    shots[picked][1] +
    '" alt="' +
    shots[picked][0] +
    '"></a></figure></div><small>点击图片查看原尺寸。采集与工程复核采用不同遮蔽方式，表单区域留白不计作设计变化。</small><h3>评审记录</h3>' +
    marks +
    "<footer>" +
    [
      link(a + "evidence/评审记录.md", "评审全文"),
      link(f + "review/source.diff", "文件差异"),
      link(f + "workflow.mp4", "写回与撤销录像"),
      link(f + "transaction.json", "事务凭据"),
      link(g + "result.json", "历史与取消"),
      link(l + "result.json", "MCP 调用"),
      i ? link(f + "paint-check.json", "底线采样") : "",
    ].join("") +
    "</footer></section>"
  );
});
md.push(
  "",
  "## 只读 MCP",
  "",
  "默认关闭。使用实际 MCP SDK 客户端通过 stdio 连接运行中的打包版，分别在两边调用 16 次，共 18 次允许、14 次按预期拒绝。每个工具均有成功调用。拒绝未单独授权的源码、受限制的本地源码、只读上游实现、越界文件、错误项目、额外参数和未注册的写工具。主动撤销与更换选区都断开原客户端。测试结束时本机套接字已清理，未自动修改全局配置。",
  "",
  ...rows[0].tools.map((name) => "- " + name),
  "",
  "## 测试边界",
  "",
  "- 真实 Electron 与真实 Codex，两个本机隔离快照，无夹具、固定回复或伪造回执。手机、跨设备协作、登录后业务和完整性能分析未覆盖。",
  "- 仅对授权的公开页面发送遮蔽后的评审截图。每个项目一次基线，Fieldnotes 两版，Moyag OS 一版。后续局部修正不再发送截图。截图不证明业务行为，评审中的未知项原样保留。独立性来自新临时线程，模型为同一供应商的实际模型。未由模型自动评分、批准或写回。",
  "- 自动评审阶段和局部样式修正阶段采用本轮不同构建。最后选用的两份单项候选在 1280 与 1440、普通与减弱动态下各完成四组工程复核，实际点击、Enter、空格与切换内容复验通过。已通过 UI 确认、写回、撤销并核对原项目哈希。",
  "- 初次联调发现勾选框继承整行宽度、面板重复 key、同名历史记录选择错误和底部标记覆盖。修正后重跑真实路径。最终数据以 summary.json 指向的通过记录为准。早期日志保留供复查。",
  "- 复核运行在 1280、1440、1920 宽的桌面窗口。停止采集验证没有产生模型调用。在途网络请求中断、五轮上限、真实异机客户端和完整自动循环换用新修正器后的再次看图未单独验证。",
  "",
  "## 本机复核",
  "",
  "在 Projects/ui-lab 运行。下面只核对现有记录和重建本地报告，不启动新的模型请求。",
  "",
  "~~~sh",
  "pnpm --filter @ui-lab/desktop typecheck",
  "codesign --verify 'desktop/dist/UI Lab.app'",
  "node scripts/desktop-acceptance/quality-report.mjs",
  "node scripts/desktop-acceptance/quality-evidence.mjs",
  "~~~",
  "",
  "新一轮运行需在桌面端核对画面、授权范围和轮次，不沿用历史授权。对应脚本为 [只读验收](../../scripts/desktop-acceptance/quality-local.mjs)、[真实评审](../../scripts/desktop-acceptance/quality-cycle.mjs)、[局部修正](../../scripts/desktop-acceptance/quality-focus.mjs) 与 [重启复核](../../scripts/desktop-acceptance/quality-gates.mjs)。",
);
fs.writeFileSync(file("验收.md"), md.join("\n") + "\n");
const html = [
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>UI Lab · 第七阶段验收</title><style>',
  "*{box-sizing:border-box}body{background:#f6f7fa;color:#1c202b;font:15px/1.7 -apple-system,BlinkMacSystemFont,sans-serif;margin:0}main{max-width:1300px;margin:auto;padding:42px 34px}h1,h2,h3{line-height:1.25;letter-spacing:-.025em}h1{font-size:35px;margin:10px 0}h2{font-size:26px;margin:10px 0}p{max-width:970px;color:#42495b}a{color:#4f40bf;text-underline-offset:3px}nav,footer,header{display:flex;align-items:center;flex-wrap:wrap;gap:7px}footer{gap:18px;margin:17px 0 5px;font-size:14px}section{border:1px solid #dadce7;padding:26px;background:white;border-radius:13px;margin:22px 0}small,figcaption{font-size:13px;color:#616777}header{justify-content:space-between}header span{padding:4px 9px;border-radius:6px;background:#fff1d4;color:#794816;font-size:13px}.pair{display:grid;gap:14px;grid-template-columns:1fr 1fr;margin:14px 0 5px}figure{margin:0;min-width:0}figcaption{margin-bottom:5px}img{display:block;width:100%;border:1px solid #dcdfe7;border-radius:6px}button{padding:6px 11px;font:inherit;font-size:14px;background:#f1f2f6;color:#44495c;border:none;border-radius:6px;cursor:pointer}button:hover{outline:1px solid #8276ce}button[aria-pressed=true]{background:#4e43c7;color:white}details{border-top:1px solid #e6e9ef;padding:10px 0}summary{cursor:pointer;font-weight:550}summary:hover{color:#5142cc}</style><main>",
  "<small>UI LAB　/　07　/　macOS · 2026.12.31</small><h1>独立看图评审与修正记录</h1><p>两个真实项目，共五次看图评审。自动迭代分别因停滞和退化停止。随后通过已有文字意见单独修正并实测，两份项目均已恢复。局部修正没有再次送模评分。</p><footer>",
  link("验收.md", "完整说明"),
  link("summary.json", "核验数据"),
  link("package.log", "构建日志"),
  link("../../docs/desktop-quality-loop.md", "使用与权限"),
  "</footer>",
  ...cards,
  "<section><small>本机只读 MCP</small><h2>9 个工具 · 32 次请求</h2><p>两个真实客户端分别连接同一应用的不同隔离配置。18 次成功，14 次按预期拒绝。授权只针对当前项目和选区，撤销后连接关闭。</p></section></main>",
  '<script>for(const b of document.querySelectorAll("button[data-shot]"))b.onclick=()=>{const section=b.closest("section"),view=section.querySelector("figure:last-child"),img=view.querySelector("img");img.src=img.parentNode.href=b.dataset.shot;img.alt=view.querySelector("figcaption").textContent=b.textContent;section.querySelectorAll("button").forEach(item=>item.setAttribute("aria-pressed",String(item===b)))}</script></html>',
];
fs.writeFileSync(file("index.html"), html.join("\n"));
