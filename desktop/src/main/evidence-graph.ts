import type { Item, Entry, Kind, Research, Lookup } from "../shared/knowledge";
import type { Lab } from "./lab";
import { SemanticSearch } from "./semantic";
import {
  index,
  checked,
  localFile,
  domainNames,
  mainDoc,
  permission,
  policies,
  registry,
  recipes,
  skillLabels,
  skillFiles,
  available,
  skillName,
} from "./resources";
import { checkPublic } from "./structure";
import { sha } from "./paths";
type Rule = {
  id: string;
  kind: string;
  name: string;
  summary: string;
  rulePath: string;
  evidenceLevel: string;
  reviewStatus: string;
  componentTypes: string[];
  sourceReferences: {
    author: string;
    section: string;
    locator: string;
    verification: string;
  }[];
};
type Term = {
  title: string;
  case: string;
  scene: string;
  pitfall: string;
  explain: string;
  technique: string;
  subject: string;
  source: string;
  video: string;
  code: string;
};
const rules: Rule[] = JSON.parse(checked("catalog/knowledge-index.json"));
const terms: Term[] = JSON.parse(checked("workbench/terms/index.json"));
const edges: { from: string; to: string; kind: string; reason: string }[] =
  JSON.parse(checked("catalog/relation-graph.json"));
const title = (file: string) =>
  available(file) ? checked(file).split("\n")[0]!.replace(/^#\s*/, "") : file;
const category: Record<string, string> = {
  "data-list": "table",
  "shared-transition": "gallery",
  "gesture-physics": "slider",
  "badge-avatar": "avatar",
  "generative-canvas": "image-card",
  "empty-loading": "empty-state",
  "cursor-pointer": "button",
  "signature-micro": "typography",
  "scroll-reveal": "hero",
  "liquid-glass": "navigation",
  toolbar: "button",
  toggle: "checkbox",
  "popover-menu": "popover",
  command: "input",
};
const connections: Record<string, string[]> = {
  "shared-hoverfill": [
    "共享悬停面",
    "可中断过渡",
    "即时切换",
    "tabs/sliding-segmented",
    "tabs/rb-rubber-segment",
    "tabs/chromatic-segmented-capsule",
  ],
  "pointer-spotlight": [
    "指向提示",
    "装饰性随动",
    "card/rb-spotlight-card",
    "button/rep-live-hover-spotlight",
  ],
  "path-beam": ["轮廓揭示", "card/magic-border-beam"],
  "proximity-dock": ["滞后跟随", "连续悬停", "liquid-glass/floating-dock"],
  "looping-rail": ["惯性滑行", "轨道变速", "data-list/infinite-marquee-wall"],
  "number-settle": ["计数反馈", "结果反馈", "signature-micro/sui-number-flow"],
  "card-to-dialog": [
    "共享元素过渡",
    "焦点归还",
    "缩略图放大",
    "dialog/origin-aware-modal",
    "gallery/shared-element-lightbox",
  ],
  "staggered-entrance": ["错落编排", "入场淡显", "data-list/sui-pinned-list"],
  "word-focus": ["内容切换", "signature-micro/rb-true-focus"],
  "elastic-limit": ["边界约束", "弹簧回弹", "slider/rb-elastic-slider"],
  "glyph-resolution": ["像素配准", "signature-micro/rb-decrypted-text"],
};
const synonyms: Record<string, RegExp> = {
  共享元素过渡:
    /(图片|图像|头像|封面|缩略图|大图).*(换|切|闪|突然|突兀|跳|瞬移|放大|连续)/,
  对象恒常性: /(头像|弹窗|对象|封面|图片).*(闪|突然|消失|丢|跳|位置|换)/,
  文字基线与可读宽度:
    /(字|文本|标题|排版|行高).*(跳|抖|晃|对齐|基线|晃动|动了)/,
  像素配准: /(文字|像素|文本|字形).*(抖|跳|糊|闪)/,
  可中断过渡: /(反复|连续|来回|快速|高频).*(点|移|切换|响应|卡|慢)/,
  共享悬停面: /(掠过|划过|滑过|悬停|鼠标).*(多|切换|选项|导航|断|跟手)/,
  弹性分段选择:
    /(分段|互斥|选项|筛选|切换|拖动|拖拽).*(拖选|切换|跟手|选项|滑块|松手|直接)/,
  提示宽限: /(提示|气泡|tooltip).*(消失|挡|断|慢|离开)/i,
};
const normalize = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");
const lines = (items: (string | undefined | null)[]) =>
  items.filter(Boolean).join("\n");
export class EvidenceGraph {
  readonly nodes = new Map<string, Item>();
  readonly links = new Map<string, Map<string, string>>();
  readonly labels = new Map<string, string>();
  readonly vector = new SemanticSearch();
  readonly documents: string[] = [];
  constructor(private lab: Lab) {
    const add = (
      kind: Kind,
      id: string,
      title: string,
      summary: string,
      tags = "",
    ) => {
      if (this.nodes.has(id)) throw Error("重复的资料 ID · " + id);
      this.nodes.set(id, { kind, id, title, summary });
      this.labels.set(id, normalize([title, tags, summary, id].join(" ")));
      this.documents.push([title, summary, tags].join(" ").slice(0, 130));
    };
    for (const t of terms)
      add(
        "动效",
        "term/" + t.title,
        t.title,
        t.explain,
        [t.scene, t.technique, t.subject].join(" "),
      );
    for (const r of rules)
      add(
        "规则",
        r.id,
        r.name,
        r.summary,
        [
          r.kind,
          ...r.componentTypes,
          ...r.sourceReferences.map((s) => s.author),
        ].join(" "),
      );
    for (const r of recipes)
      add("配方", r.id, r.name, r.goal, r.applicability + " " + r.trigger);
    for (const c of lab.catalog)
      add(
        "组件",
        c.id,
        c.name,
        c.summary,
        c.category +
          " " +
          c.en +
          " " +
          c.scene +
          " " +
          c.license +
          " " +
          (c.kind ?? ""),
      );
    for (const [id, name] of Object.entries(skillLabels))
      add("Skills", "skill/" + id, name, "ui-lab-" + id);
    for (const file of [
      mainDoc,
      ...domainNames,
      "docs/DESIGN_DECISION_RECORD.md",
      "docs/INTERACTION_RECIPE_ENGINE.md",
      "docs/DESIGN_KNOWLEDGE_MAP.md",
      "docs/VISUAL_QUALITY_LOOP.md",
    ])
      add(
        "规范",
        file,
        file === mainDoc ? "设计决策宪章 V2" : title(file),
        file,
      );
    for (const row of Object.values(registry))
      add(
        "上游",
        "registry/" + row.id,
        row.name,
        row.description ?? row.id,
        row.id + " " + row.license + " " + row.category,
      );
    const link = (a: string, b: string, reason: string) => {
      if (!this.nodes.has(a) || !this.nodes.has(b) || a === b) return;
      for (const [x, y] of [
        [a, b],
        [b, a],
      ] as const) {
        const map = this.links.get(x) ?? new Map<string, string>();
        if (!map.has(y)) map.set(y, reason);
        this.links.set(x, map);
      }
    };
    for (const t of terms) link("term/" + t.title, t.case, "词汇表原始案例");
    for (const r of recipes) {
      for (const k of connections[r.id.split("/")[1]!] ?? []) {
        const id = k.includes("/")
          ? k
          : "term/" + terms.find((t) => t.title.split(" ")[0] === k)?.title;
        if (!this.nodes.has(id)) throw Error("配方映射失效 · " + k);
        link(r.id, id, "桌面推导 · 行为相近，需在目标复验");
      }
      link(r.id, r.principleId, "配方原则");
      link(r.id, r.patternId, "配方模式");
      link(
        r.id,
        "registry/" + r.implementation.componentId,
        "上游示范 · 仅作索引",
      );
    }
    for (const edge of edges)
      if (edge.kind !== "component-type")
        link(
          edge.from,
          edge.kind === "registry-example" ? "registry/" + edge.to : edge.to,
          edge.reason,
        );
    for (const p of Object.values(policies)) {
      if (p.related)
        link(
          p.id,
          "registry/" + p.related,
          p.sameURL && p.match ? "同址且入口一致" : "同名候选 · 未并库",
        );
      for (const id of p.rules) link(p.id, id, "本地清单声明");
      for (const t of p.terms) link(p.id, "term/" + t, "本地清单声明");
      const type = p.id.split("/")[0]!;
      const target = category[type] ?? type;
      const candidates = rules.filter((r) => r.componentTypes.includes(target));
      for (const r of (candidates.length
        ? candidates
        : rules.filter((r) => r.id === "principle/functional-motion")
      ).slice(0, 2))
        link(
          p.id,
          r.id,
          candidates.length
            ? "桌面推导 · 组件类型 " + target
            : "通用动效原则 · 需验证适用性",
        );
    }
    for (const r of rules) {
      const area = r.id.includes("book-")
        ? 1
        : r.componentTypes.includes("form")
          ? 7
          : r.id.includes("taste") || r.id.includes("judgment")
            ? 10
            : 2;
      link(r.id, domainNames[area - 1]!, "桌面推导 · 领域规范");
      link(r.id, "docs/DESIGN_KNOWLEDGE_MAP.md", "证据来源说明");
    }
    for (const id of Object.keys(skillLabels))
      for (const f of skillFiles(id)) link("skill/" + id, f, "Skill 运行依赖");
    for (const f of domainNames) link(mainDoc, f, "领域规范");
  }
  async search({
    query,
    kind,
    limit,
  }: Extract<Research, { op: "search" }>): Promise<Lookup> {
    this.vector.start(this.documents);
    const phrase = normalize(query);
    const scores = await this.vector.query(phrase ? query : "");
    const maximum = Math.max(0, ...scores);
    const ordered = Array.from(this.nodes.values())
      .flatMap((node, i) => {
        if (kind && kind !== node.kind) return [];
        const text = this.labels.get(node.id)!;
        const name = normalize(node.title);
        const alias = synonyms[node.title.split(" ")[0]!]?.test(query);
        const score = scores[i] ?? 0;
        const exact =
          phrase && (name === phrase || normalize(node.id) === phrase);
        const tokens = query
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .map(normalize)
          .filter(Boolean);
        const keyword =
          phrase &&
          (text.includes(phrase) ||
            (tokens.length > 1 &&
              tokens.every((token) => text.includes(token))));
        const pairs =
          phrase.length >= 3
            ? Array.from(phrase.slice(1), (_, j) => phrase.slice(j, j + 2))
            : [];
        const overlap = pairs.length
          ? pairs.filter((p) => text.includes(p)).length / pairs.length
          : 0;
        const domain =
          /界面|交互|动画|动效|过渡|按钮|滚动|页面|布局|字体|点击|悬停|切换|指针|拖|菜单|卡片|抽屉|导航|提示|输入框|滑块|窗口|文本|文字|图片|图标|头像|控件|触发|弹窗|配色|字号|设计|图像|面板|选项|反馈|鼠标|键盘|hover|focus|tab|button|modal|motion|css|ui设计/i.test(
            phrase,
          );
        const semantic =
          phrase.length >= 2 &&
          score >= Math.max(0.854, maximum - 0.023) &&
          (domain || overlap > 0.2 || score > 0.913);
        if (query.trim() && !keyword && !alias && !semantic && overlap < 0.48)
          return [];
        const rank = !phrase
          ? 0
          : (exact
              ? 5
              : alias
                ? 3
                : name.includes(phrase)
                  ? 2
                  : keyword
                    ? 1
                    : 0) +
            0.45 * overlap +
            score;
        return [
          {
            ...node,
            rank,
            score: score || undefined,
            reason: !phrase
              ? node.kind
              : exact
                ? "精确名称"
                : alias
                  ? "症状别名"
                  : keyword
                    ? "关键词"
                    : overlap >= 0.48
                      ? "部分匹配"
                      : "语义相近 · 需确认",
          },
        ];
      })
      .sort((a, b) => b.rank - a.rank);
    return {
      total: ordered.length,
      hits: ordered.slice(0, limit),
      mode:
        phrase && this.vector.ready && !scores.length
          ? "语义检索超时 · 仅关键词"
          : this.vector.mode,
      ready: this.vector.ready,
    };
  }
  read(id: string): Entry {
    const node = this.nodes.get(id);
    if (!node) throw Error("找不到资料");
    const links = [...(this.links.get(id) ?? [])].map(([key, reason]) => ({
      ...this.nodes.get(key)!,
      reason,
    }));
    const result: Entry = { ...node, sections: [], links };
    const section = (title: string, text: string | undefined) => {
      if (text) result.sections.push({ title, text });
    };
    if (node.kind === "规范") {
      if (!available(id)) result.unavailable = "原件缺失或版本变化，暂停使用";
      else {
        section("固定版本", index.revision + " · " + index.hashes[id]);
        section("原文", checked(id));
      }
    }
    if (node.kind === "Skills") {
      const key = id.split("/")[1]!;
      const docs = skillFiles(key);
      const missing = docs.filter((f) => !available(f));
      if (missing.length) result.unavailable = "停用 · " + missing.join("、");
      section(
        "运行方式",
        key === "visual-critic"
          ? "只读预审。仅有控件测量，缺少截图时不作视觉结论。"
          : key === "design-loop"
            ? "只拟定迭代与验收计划。需由设计者逐项决定是否执行。"
            : "仅用当前选区测量、设计依据与模板调用 Codex。结果由你决定是否带入抽卡。",
      );
      section(
        "依赖核验 · " + (docs.length - missing.length) + " / " + docs.length,
        docs
          .map((f) => (missing.includes(f) ? "缺失或已改变" : "✓") + " " + f)
          .join("\n"),
      );
      if (available(skillName(key)))
        section("Skill 原文", checked(skillName(key)));
    }
    const r = rules.find((x) => x.id === id);
    if (r) {
      result.demo = true;
      section(
        "来源与审阅",
        lines([
          r.evidenceLevel +
            " · " +
            (r.reviewStatus === "pending" ? "待人工复核" : r.reviewStatus),
          ...r.sourceReferences.map((s) =>
            lines([s.author + " · " + s.section, s.locator]),
          ),
        ]),
      );
      section("规则原文", localFile(r.rulePath).toString());
    }
    const t = terms.find((v) => "term/" + v.title === id);
    if (t) {
      result.demo = true;
      section("适用情境", t.scene);
      section("避开", t.pitfall);
      section("做法", t.technique);
      section("出处", t.source);
      result.prompt = [
        t.explain,
        t.technique,
        "避免" + t.pitfall,
        "保留键盘操作，检查快速反向和减弱动态。",
      ].join(" ");
      if (
        t.code.startsWith("knowledge/") ||
        t.code === "workbench/terms/hover-actions.js"
      )
        result.code = checkPublic(localFile(t.code).toString()).slice(0, 16000);
      if (t.video === "workbench/terms/media/hover-fill-slow.mp4")
        result.film =
          "data:video/mp4;base64," + localFile(t.video).toString("base64");
      else if (/^workbench-media\/terms\/[^/]+\.mp4$/.test(t.video))
        result.film =
          "data:video/mp4;base64," +
          localFile("public/" + t.video).toString("base64");
    }
    const recipe = recipes.find((x) => x.id === id);
    if (recipe) {
      section("适用", recipe.applicability);
      section("排除", recipe.unsuitable);
      section(
        "触发与反馈",
        lines([recipe.trigger, recipe.visualChange, recipe.enter, recipe.exit]),
      );
      section(
        "状态转换 · 起点 " + recipe.machine.initial,
        recipe.machine.transitions
          .map(([a, event, b]) => a + " → " + event + " → " + b)
          .join("\n"),
      );
      section(
        "中断、键盘与减弱动态",
        lines([
          recipe.interruptibility,
          recipe.keyboard,
          recipe.reducedMotion,
          recipe.accessibility,
        ]),
      );
      section("逐项验收", lines(recipe.acceptance));
      section("限制与取舍", lines([...recipe.limitations, recipe.tradeOffs]));
    }
    const p = policies[id];
    if (p) {
      const policy = permission(id);
      result.demo = !!this.lab.catalog.find((c) => c.id === id)?.demo;
      section(
        policy.access === "metadata-only"
          ? "仅行为参考 · 不发送源码"
          : "本地源码参考",
        policy.reason,
      );
      section(
        "本地登记",
        lines([
          p.source.upstreamName,
          p.source.license,
          p.source.upstreamUrl,
          p.manifest,
          p.entry + " · " + policy.localHash,
          "依赖 · " + (p.dependencies.join("、") || "未声明，不自动安装"),
          p.related
            ? "映射 · " +
              (p.sameURL ? "地址一致" : "地址不同") +
              " / " +
              (p.match ? "入口一致" : "入口不同")
            : "没有同名映射",
        ]),
      );
      const runtime = this.lab.catalog.find((c) => c.id === id);
      if (runtime?.kind)
        section(
          "交互注册表",
          runtime.kind +
            " · " +
            (runtime.sourceOnly ? "仅源码轨实现行为" : "支持匹配后的快速预览"),
        );
    }
    const remote = registry[id.replace(/^registry\//, "")];
    if (node.kind === "上游" && remote) {
      section(
        "上游登记 · 仅索引",
        lines([
          remote.id,
          remote.license + " · " + remote.sourceAccess,
          remote.sourceAccessReason,
          remote.upstreamVersion,
          remote.sourceCommit,
          remote.lastScannedAt,
          remote.documentationUrl,
          ...remote.evidence,
        ]),
      );
      section(
        "依赖许可",
        lines(
          remote.deps.map((d) =>
            [d.name, d.version, d.license, d.status].join(" · "),
          ),
        ) || "未声明",
      );
      section(
        "属性与变体",
        lines(
          [...(remote.props ?? []), ...(remote.variants ?? [])].map(
            (k) => k.name,
          ),
        ),
      );
      section(
        "来源指纹",
        lines((remote.sourceFiles ?? []).map((s) => s.url + "\n" + s.sha256)),
      );
    }
    section("条目 ID", id + " · " + sha(JSON.stringify(node)).slice(0, 12));
    return result;
  }
}
