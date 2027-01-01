import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { hosts } from "./session.mjs";
import { snapshot } from "./receipts.mjs";

const root = path.resolve("reports/decision-2026-12-31");
const file = (p) => path.join(root, p);
const read = (p) => JSON.parse(fs.readFileSync(file(p)));
const required = (p) => {
  assert(fs.statSync(file(p)).size > 0, p);
  return p;
};
const json = (p, v) =>
  fs.writeFileSync(file(p), JSON.stringify(v, null, 2) + "\n");
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const link = (p, t) =>
  '<a href="' + encodeURI(required(p)) + '">' + escape(t) + "</a>";
const scan = (dir, pattern) =>
  fs
    .readdirSync(file(dir))
    .filter((d) => pattern.test(d))
    .sort()
    .reverse()
    .map((x) => path.join(dir, x));
const latest = (prefix, pattern, leaf, pred) =>
  scan(prefix, pattern).find(
    (p) => fs.existsSync(file(p + "/" + leaf)) && pred(read(p + "/" + leaf)),
  );
const catalog = read("index.json"),
  sources = read("sources.json"),
  independent = read("independent.json");
assert(
  catalog.visited === 1433 &&
    catalog.invalid.length === 0 &&
    catalog.unlinked.length === 0 &&
    catalog.examples.length === 15,
);
assert(catalog.results.every((row) => row.ready));
assert.equal(independent.active, null);
assert(
  independent.sizes.every(
    (row) =>
      row.boxes.overflow === 0 &&
      row.views.every(
        (v) =>
          v.overlap === 0 &&
          v.inside.overlays === 0 &&
          v.inside.reachable === v.inside.visible,
      ),
  ),
);
const executed = new Set(),
  ids = new Set();
const runs = hosts.map((host, ordinal) => {
  const dir =
    process.argv[ordinal + 2] ??
    latest(
      "",
      new RegExp("^decision-" + ordinal + "-\\d+$"),
      "result.json",
      (v) => v.name === host.id,
    );
  assert(dir && new RegExp("^decision-" + ordinal + "-\\d+$").test(dir));
  const data = (name) => read(dir + "/" + name + ".json");
  const result = data("result"),
    baseline = data("before"),
    final = data("after");
  const hashes = data("hashes"),
    record = data("decision"),
    negative = data("negative"),
    verdict = data("verdict");
  assert.deepEqual(baseline, final);
  assert.deepEqual(baseline, snapshot(host));
  assert(baseline.clean && baseline.trees === 1);
  assert.deepEqual(hashes.final, baseline);
  assert(
    hashes.written.length >= 2 &&
      hashes.written.every((h) => h.expected === h.actual),
  );
  assert(hashes.restored.every((h) => h.actual === h.before));
  assert.equal(negative.verdict, "blocked");
  assert(
    negative.checks.some((row) => row.issues.some((v) => v.includes("锁定"))),
  );
  assert(
    verdict.stage === "verified" &&
      verdict.checks.length === 4 &&
      verdict.checks.every((c) => !c.issues.length),
  );
  assert.equal(record.id, result.audit[1].version);
  assert(
    record.events.filter((e) => e.detail.startsWith(result.transaction))
      .length === 2,
  );
  assert(
    hashes.live.before === 1 &&
      hashes.live.after === 2 &&
      !hashes.live.keyboardConfirmation,
  );
  const candidates = ["A", "B", "C"].map((letter, i) => {
    const r = data(letter + "/run"),
      manifest = data(letter + "/manifest");
    const decision = manifest.decision;
    const files = manifest.sources.references.map((v) => ({
      id: v.id,
      access: v.policy.access,
      count: v.sources.length,
    }));
    assert(
      files.some((f) => f.access === "metadata-only" && f.count === 0) &&
        files.some((f) => f.access === "local-reference" && f.count > 0),
    );
    assert.equal(decision.guide.hash.length, 64);
    assert(
      decision.skillRuns.length &&
        decision.chosen.some((id) => id.startsWith("interaction-recipe/")),
    );
    assert(r.tokens > 0 && r.turnId && r.threadId && !ids.has(r.turnId));
    ids.add(r.turnId);
    return {
      letter,
      name: result.audit[i].name,
      version: result.audit[i].version,
      files,
      thread: r.threadId,
      turn: r.turnId,
      tokens: r.tokens,
      model: r.model,
      fingerprint: data(letter + "/changes").fingerprint,
    };
  });
  assert.equal(new Set(candidates.map((r) => r.fingerprint)).size, 3);
  const receipts = path.join("workbench/.local/desktop", dir, "skill-runs");
  const skills = fs
    .readdirSync(receipts)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const { id, version, model, turn, thread, tokens, dependencies } =
        JSON.parse(fs.readFileSync(path.join(receipts, f)));
      assert(
        dependencies.length >= 5 && version && tokens > 0 && thread && turn,
      );
      assert.equal(data("skill-" + id).turn, turn);
      executed.add(id);
      return { id, version, model, turn, thread, tokens, dependencies };
    });
  json(dir + "/skill-runs.json", skills);
  const restart = latest(
    dir,
    /^restart-\d+$/,
    "result.json",
    (r) => r.ok && r.tune,
  );
  const continued = restart ? read(restart + "/result.json") : null;
  if (continued) {
    assert.equal(continued.ledger.transaction, result.transaction);
    assert.equal(continued.tune.parent, continued.generated.version);
    assert.equal(continued.generated.files, 0);
    assert(
      continued.checks.length === 4 &&
        continued.forward.after === 2 &&
        continued.reverse.after === 1,
    );
    assert.deepEqual(continued.final, baseline);
  }
  const journey = latest(
    "",
    /^(Fieldnotes|Moyag-OS)-first-\d+$/,
    "report.json",
    (r) => r.name === host.id && r.ok,
  );
  if (journey) assert.deepEqual(read(journey + "/report.json").final, baseline);
  const controls = latest(
    dir,
    /^controls-\d+$/,
    "result.json",
    (row) => row.ok,
  );
  assert(controls && journey && restart, host.id + " 的补充验收尚未结束");
  const behaviour = read(controls + "/result.json");
  assert.equal(behaviour.selected, record.id);
  assert.deepEqual(behaviour.final, baseline);
  assert.deepEqual(behaviour.errors, []);
  assert.deepEqual(
    behaviour.checks.map((v) => v.mode),
    ["no-preference", "reduce"],
  );
  for (const c of behaviour.checks) {
    assert.deepEqual(c.keys, ["Enter", "Space"]);
    assert.deepEqual(c.click, [2, 1]);
    assert(c.forward.after === 2 && c.reverse.after === 1);
    if (c.mode === "reduce")
      assert(
        c.style.every((button) =>
          button
            .at(-1)
            .split(",")
            .every((s) => parseFloat(s) === 0),
        ),
      );
  }
  const follow = read(journey + "/report.json");
  assert(
    follow.ok &&
      follow.choices.length === 3 &&
      follow.selected.length === 2 &&
      follow.approved.length === 2 &&
      follow.approved.every((post) => post.status === "已解决"),
  );
  assert(follow.drag.after === 2 && follow.reversed.after === 1);
  assert.deepEqual(follow.errors, []);
  const retries = scan(dir, /^attempt-/);
  if (retries.length) {
    const retry = data("retry");
    const previous = read(retries.at(-1) + "/draw.json");
    assert.deepEqual(
      retry.retained,
      previous.cards.filter((c) => c.stage === "ready").map((c) => c.id),
    );
    assert(
      retry.retained.every((id) =>
        data("draw").cards.some((c) => c.id === id && c.stage === "ready"),
      ),
    );
  }
  return {
    name: host.id,
    route: host.route,
    dir,
    candidates,
    skills,
    baseline,
    transaction: result.transaction,
    changed: hashes.written.map((f) => f.path),
    drag: hashes.live,
    checks: verdict.checks.map((c) => ({
      mode: c.mode,
      width: c.width,
      issues: c.issues.length,
    })),
    events: record.events.map((e) => e.label),
    retries,
    restart,
    continued,
    controls,
    journey,
  };
});
assert.equal(executed.size, 5);
const actions = scan("", /^actions-\d+$/).filter((p) =>
  fs.existsSync(file(p + "/actions.json")),
);
const tested = new Map();
for (const dir of actions.toReversed())
  for (const row of read(dir + "/actions.json").rows)
    tested.set(row.kind + "/" + row.mode, { dir, passed: row.passed });
const good = [...tested.values()].filter((v) => v.passed).length;
assert.equal(good, 32, "需要 16 项快速预览 × 2 种动态模式");
const status = {
  runs,
  index: {
    visited: catalog.visited,
    examples: catalog.examples.length,
    search: catalog.results.map((r) => [r.q, r.hits[0]?.title ?? null]),
  },
  sources,
  skills: [...executed],
  windows: independent.sizes.map((s) => s.window.width),
  actions: { runs: actions, passed: good, measured: tested.size },
};
execFileSync("codesign", ["--verify", "desktop/dist/UI Lab.app"]);
json("summary.json", status);
const md = [
  "# UI Lab 第五阶段 · 本机桌面验收",
  "",
  "2026-12-31　｜　macOS · 打包版 Electron · 本机 Codex　｜　未推送",
  "",
  "[交互证据页](index.html)　·　[核验结果](summary.json)　·　[运行与维护](../../docs/desktop-decision.md)",
  "",
  "## 验收结论",
  "",
  "两个真实前端快照各完成 3 版源码抽卡、键盘切卡、并排比较、选择 B、差异审查、锁定项负向拦截、通过双动效复核、真实文件写回、拖选和撤销。两边合计核对 2,258 个跟踪文件的恢复摘要。参考创作、自然语言微调和评论批改用独立候选复验，未把这些附加候选再次写回。",
  "",
  "| 项目 | 目标与实测 | 写回文件 | 还原跟踪文件 |",
  "|---|---|---:|---:|",
  ...runs.map(
    (r) =>
      "| " +
      r.name +
      " | " +
      (r.name === "Fieldnotes"
        ? "分类筛选从 156 条变为 85 条"
        : "登录方式切换，密码控件随之隐藏，未读取值") +
      " | " +
      r.changed.length +
      " | " +
      r.baseline.files +
      " |",
  ),
  "",
  "## 六项接入",
  "",
  "1. **设计宪章**　固定 V2 与 12 份分册，按任务加载相关章节。参见[原件比对](origin.log)和[运行资料核验](sources.json)。",
  "2. **五个 Skills**　5 个项目级入口、7 份附属资料，分别走真实模型回合。视觉方向、设计审查与交互设计在 Fieldnotes 运行，视觉评审、迭代规划与交互设计在 Moyag OS 运行。只读分析由操作者选择带入生成。",
  "3. **独立知识库**　应用逐条读取 1,433 个索引项，无失效资料。1280、1440、1920 宽的独立视口中，正例可操作，反例可并列查看。三种宽度均无壳层覆盖，控件中心可命中。参见[尺寸记录](independent.json)、[独立演示](independent-1280.png)与[反例对照](compare-standalone.png)。",
  "4. **组件治理**　491 个本地组件与 670 项只读上游索引分开管理。160 对同名候选中，26 对同地址，6 对入口摘要相同，4 对同时满足。25 个本地实现允许作为源码参考，其余 466 个只可按元数据参考。六版请求中，共享滑块带入两个本地文件，受限弹性拖选始终为零文件。此判断是本机使用策略，不授予再分发许可。",
  "5. **关联与交互**　156 条规则、83 个词条、11 个状态机配方通过原始出处、清单声明和标明推导关系的链接互查。15 条上游示例引用全部可达。实际操作了可中断过渡示例，连接共享选区、组件和规则，生成清单保留配方、操作约束、规则、引用权限和 Skill 版本。",
  "6. **取舍与记录**　版本保留基础事实、候选依据、排除项、检查动作、未知项以及操作者的选择理由。重启后核对实际事务，下一轮创作检查已启用经验 ID。采纳为测试操作者在隔离配置中的操作，不代表最终用户的审美批准。",
  "",
  "## 逐项目证据",
];
for (const r of runs) {
  const d = r.dir,
    more = r.continued,
    other = read(r.journey + "/report.json");
  md.push(
    "",
    "### " + r.name,
    "",
    "从 " +
      r.route +
      " 选中真实部件。生成 " +
      r.candidates.map((c) => c.name).join("、") +
      "。A、B、C 的指纹与回合 ID 互异。四项写回复核覆盖 1280、1440 和普通、减弱动态。故意改变锁定标题颜色时均被拦截，恢复后复验通过。",
    "",
    "- [选用依据](" +
      d +
      "/basis.png) · [词条](" +
      d +
      "/term.png) · [配方](" +
      d +
      "/recipe.png) · [许可](" +
      d +
      "/access.png) · [Skill 运行回合](" +
      d +
      "/skill-runs.json)",
    "- [并排比较](" +
      d +
      "/paired.png) · [候选请求](" +
      d +
      "/B/manifest.json) · [真实 Diff](" +
      d +
      "/source.diff) · [拦截](" +
      d +
      "/negative.json) · [复核](" +
      d +
      "/verdict.json)",
    "- [写回录像](" +
      d +
      "/workflow.mp4) · [事务与文件摘要](" +
      d +
      "/hashes.json) · [决策记录](" +
      d +
      "/决策记录.md) · [重启后的记录](" +
      r.restart +
      "/record.json)",
    "- [重开同一版本并操作](" +
      r.controls +
      "/result.json) · [减弱动态实拍](" +
      r.controls +
      "/selection-reduce.png)。重开未调用模型，两种模式均验证 Enter、空格、点击、正反拖选和静态高亮，减弱动态时两项按钮的过渡时长为零。",
    "- [AI 诊断](" +
      r.restart +
      "/diagnosis.json)覆盖 " +
      more.diagnosis.count +
      " 个部件。[采样和续作](" +
      r.restart +
      "/result.json)使用 " +
      more.clip.frames +
      " 帧真实录制，参考创作过滤受限代码，保留上轮经验。第二个部件微调后实测为 " +
      more.tune.computed.join("、") +
      "，原拖选仍支持双向切换并通过 4 项复核。",
    "- [跨页与走查](" +
      r.journey +
      "/report.json)访问 " +
      other.context.route +
      " 再回到底版。本地浏览器来宾参与回复。两条意见进入真实 Codex 批改，未勾选意见留在原走查中。结果分别复验交互和样式。[批改清单](" +
      r.journey +
      "/" +
      (fs.existsSync(file(r.journey + "/retry/A/manifest.json"))
        ? "retry"
        : "batch") +
      "/A/manifest.json) · [走查录像](" +
      r.journey +
      "/workflow.mp4)",
    "- 写回和撤销共用事务 `" +
      r.transaction +
      "`。还原摘要 `" +
      r.baseline.digest +
      "`。",
  );
  if (fs.existsSync(file(r.journey + "/retry/A/manifest.json")))
    md.push("- 本轮评论批改首次未通过预检，随后通过桌面端重试入口重新生成。");
  if (r.continued.checks.some((v) => v.unknown)) {
    const pixels = read(r.restart + "/gradient-check.json");
    assert(
      pixels.length === 4 &&
        pixels.every((item) => item.inkPixels > 0 && item.min > 4.5),
    );
    md.push(
      "- 本次微调对象为渐变页面上的页眉文字，自动检查在四组中均标为未知，未把它算作自动通过的对比度点。使用实际复核截图，分别从文字上下两行取 346 个邻近背景像素，与文字主色比较，最低约 " +
        Math.min(...pixels.map((v) => v.min)).toFixed(2) +
        "∶1。只代表该位置和这四张图。[像素测量](" +
        r.restart +
        "/gradient-check.json) · [原始自动检查](" +
        r.restart +
        "/verdict.json)",
    );
  }
  if (r.retries.length)
    md.push(
      "- Fieldnotes A 首次产出未保留原控件结构签名，预检拒绝了该版。验收通过应用的重试按钮保留 B、C，仅重新生成 A。[首次失败](" +
        d +
        "/attempt-1/A/failure.json) · [保留清单](" +
        d +
        "/retry.json)",
    );
}
md.push(
  "",
  "## 检索实测",
  "",
  "本机多语言 E5 为 384 维，混合名称、标签和别名。以下为实测首项，仅覆盖这组问题。完整分数及命中理由见[索引记录](index.json)。",
  "",
  "| 输入 | 首项结果 |",
  "|---|---|",
  ...status.index.search.map(
    ([q, a]) => "| " + q + " | " + (a ?? "没有可靠匹配") + " |",
  ),
  "",
  "## 回归与限制",
  "",
  "最新打包版通过 [严格类型检查、打包及 17 项处理器摘要校验](package.log)，本地签名验证通过。快速预览初测发现切换到折叠导航后保留了不再可见的磁吸按钮引用，修复后重走整套路径。[16 个快速交互 × 两种模式](" +
    actions[0] +
    "/actions.json) 的 32 项全部通过。第 17 项弹性拖选在两个真实项目的源码轨独立验收。主要写回测试在快速轨修复前完成，最后改动只影响快速预览参考过滤。",
  "",
  "单机前端快照和本机浏览器来宾，未测异机协作、登录后业务、真人首次使用、完整读屏或所有组件逐一移植。未提交登录表单。没有用夹具、假模型或固定供应商结果。视觉评审使用匿名结构和测量，未向模型发送截图，不作独立视觉通过判定。迭代 Skill 生成计划，执行和确认由操作者控制。模型不可用时的降级代码已实现，未通过破坏本机模型文件来模拟故障。",
  "",
  "## 复跑",
  "",
  "在 Projects/ui-lab 根目录执行。写回脚本只针对已登记、干净且摘要匹配的两个隔离快照。真实模型调用会消耗额度。最后一条重新核对历史证据和当前文件摘要，并生成本地报告。",
  "",
  "```sh",
  "python3 desktop/scripts/import-decision.py --check",
  "node desktop/scripts/verify-decision.mjs",
  "pnpm --filter @ui-lab/desktop pack:mac",
  "codesign --verify 'desktop/dist/UI Lab.app'",
  "export UI_LAB_PACKAGED=1 UI_LAB_BUNDLED_NODE=1",
  "node scripts/desktop-acceptance/decision-index.mjs",
  "node scripts/desktop-acceptance/decision.mjs 0",
  "node scripts/desktop-acceptance/decision.mjs 1",
  "# 如需复跑新验收，请改用上面两次输出的新配置名",
  ...runs.flatMap((r) => [
    "node scripts/desktop-acceptance/decision-revisit.mjs " + r.dir,
    "node scripts/desktop-acceptance/decision-controls.mjs " + r.dir,
  ]),
  "node scripts/desktop-acceptance/notes-contrast.mjs reports/decision-2026-12-31/" +
    runs[1].restart +
    " --decision",
  "node scripts/desktop-acceptance/journey.mjs 0 first decision-journey-0",
  "node scripts/desktop-acceptance/journey.mjs 1 first decision-journey-1",
  "node scripts/desktop-acceptance/electron-actions.mjs --decision",
  "node scripts/desktop-acceptance/decision-report.mjs " +
    runs.map((r) => r.dir).join(" "),
  "```",
  "",
);
fs.writeFileSync(file("验收.md"), md.join("\n"));

const html = [
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>UI Lab · 第五阶段验收</title><style>',
  "*{box-sizing:border-box}body{margin:0;background:#f6f6f9;color:#222431;font:15px/1.65 -apple-system,BlinkMacSystemFont,sans-serif}main{max-width:1170px;margin:auto;padding:42px 34px}a{color:#4636c9;text-decoration:underline;text-underline-offset:4px}h1{font-size:36px;letter-spacing:-1px;line-height:1.2;margin:12px 0 15px}h2{margin:12px 0}section{background:white;border:1px solid #dfdfe6;margin-bottom:24px;border-radius:13px;padding:24px}section>p{max-width:900px}small{color:#655d85;font-weight:600}nav{display:flex;gap:18px;flex-wrap:wrap;margin:18px 0}button{font:inherit;border:none;background:transparent;border-radius:7px;padding:6px 12px;color:#494c57;cursor:pointer}button[aria-pressed=true]{background:#5244cf;color:white}button:hover{box-shadow:0 0 0 1px #6253e1}img{width:100%;border-radius:8px;border:1px solid #dedee7;display:block}figure{margin:18px 0 10px}code{font:12px ui-monospace,monospace;word-break:break-all}table{width:100%;text-align:left;border-collapse:collapse}td,th{padding:10px 6px;border-bottom:1px solid #ececf2}td:first-child{width:28%}summary{cursor:pointer}footer{color:#5a5c65}</style><main>",
  "<small>UI LAB　/　macOS　/　2026.12.31</small><h1>从设计依据到真实写回</h1><p>两个项目，六个可运行的源码候选。两次写回后的实际操作与撤销均有记录。所有项目文件已恢复。</p><nav>",
  link("summary.json", "核验数据"),
  link("sources.json", "来源核验"),
  link("index.json", "检索记录"),
  link("independent-1280.png", "无项目试用"),
  link("package.log", "打包日志"),
  link("origin.log", "固定版本核验"),
  link("验收.md", "完整说明"),
  ...new Set(
    [...tested.values()].map((v) =>
      link(v.dir + "/actions.json", "快速预览核验"),
    ),
  ),
  "</nav>",
];
for (const r of runs) {
  const d = r.dir + "/";
  const pictures = [
    ["pair", "paired", "并排比较"],
    ["base", "basis", "选用依据"],
    ["term", "term", "动效词汇"],
    ["recipe", "recipe", "交互配方"],
    ["policy", "access", "组件权限"],
    ["skill", "skill-interaction-design", "Skill 建议"],
    ["deny", "blocked", "锁定拦截"],
    ["allow", "verified", "复核通过"],
    ["drag", "applied-drag", "真实拖选"],
    ["history", "restored-decision", "撤销记录"],
  ];
  html.push(
    "<section><small>" +
      escape(r.route) +
      "</small><h2>" +
      escape(r.name) +
      "</h2><p>" +
      (r.name === "Fieldnotes"
        ? "松手后列表从 156 条切到 85 条。"
        : "松手后登录方式和表单结构切换。未填写凭据，未提交表单。") +
      " 选择 B 版写入 " +
      r.changed.length +
      " 个文件，撤销后 " +
      r.baseline.files +
      ' 个跟踪文件的整体摘要与基线一致。</p><div class="pictures">',
  );
  for (const [key, image, title] of pictures)
    html.push(
      '<button aria-pressed="' +
        (key === "pair") +
        '" data-shot="' +
        required(d + image + ".png") +
        '">' +
        title +
        "</button>",
    );
  html.push(
    '</div><figure><a href="' +
      d +
      'paired.png"><img alt="并排比较" src="' +
      d +
      'paired.png"></a></figure><nav>',
    ...[
      ["workflow.mp4", "窗口录像"],
      ["source.diff", "源码差异"],
      ["decision.json", "设计决策"],
      ["skill-runs.json", "技能版本"],
      ["negative.json", "负向拦截"],
      ["verdict.json", "双动效复核"],
      ["hashes.json", "写回和还原"],
    ].map(([p, t]) => link(d + p, t)),
    r.restart ? link(r.restart + "/result.json", "重启、参考与微调") : "",
    link(r.controls + "/result.json", "键盘与拖选"),
    link(r.journey + "/report.json", "跨页与走查"),
    link(r.journey + "/workflow.mp4", "评论批改录像"),
    r.retries.length ? link(r.dir + "/retry.json", "保留通过版本并重试") : "",
    "</nav><details><summary>查看生成回合与文件摘要</summary><table><tr><th>候选</th><th>真实模型回合</th><th>证据</th></tr>",
  );
  for (const c of r.candidates)
    html.push(
      "<tr><td>" +
        c.letter +
        " · " +
        escape(c.name) +
        "</td><td><code>" +
        c.turn +
        "</code></td><td>" +
        link(d + c.letter + "/manifest.json", "请求清单") +
        "</td></tr>",
    );
  html.push(
    "</table><p>写回与撤销　<code>" +
      r.transaction +
      "</code></p><p>还原摘要　<code>" +
      r.baseline.digest +
      "</code></p></details></section>",
  );
}
html.push(
  "<section><h2>无项目检索</h2><p>已从打包版逐条读取 " +
    catalog.visited +
    " 个条目。上游索引只提供元数据。相似度仅用于找资料，无法代表设计质量。</p><table><tr><th>设计问题</th><th>首项结果</th></tr>",
  ...status.index.search.map(
    ([q, a]) =>
      "<tr><td>" +
      escape(q) +
      "</td><td>" +
      escape(a ?? "没有可靠匹配") +
      "</td></tr>",
  ),
  '</table></section><footer>范围限本机前端快照。登录后业务、异机协作、真人偏好与独立看图评审不在本次证明范围内。</footer></main><script>document.querySelectorAll("button[data-shot]").forEach(button=>button.onclick=()=>{const panel=button.closest("section");const img=panel.querySelector("img");img.src=img.parentNode.href=button.dataset.shot;img.alt=button.textContent;panel.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)))})</script></html>',
);
fs.writeFileSync(file("index.html"), html.join("\n"));
console.log(
  status.runs.map((r) => [r.name, r.dir, r.restart, r.journey]),
  "quick",
  good,
  tested.size,
);
