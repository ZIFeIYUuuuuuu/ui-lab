import type { Target } from "../shared/contracts";
import { exclusive } from "../shared/knowledge";
import type { Family, Verdict, Gate, Analysis, Match } from "../shared/scan";
import { recipes, policies, permission, registry } from "./resources";
import { dedup } from "./component-scan";

type Handler = {
  id: string;
  group: string;
  kind: string;
  handler: string;
  conflicts: string[];
};
const handlers = new Map<string, Handler>();
export function registerHandlers(entries: Handler[]) {
  for (const entry of entries) handlers.set(entry.id, entry);
}
type Capability =
  | "互斥状态"
  | "单操作面"
  | "独立工具"
  | "重复内容"
  | "定向开关"
  | "数值状态"
  | "模态触发"
  | "拖动范围"
  | "非交互标题"
  | "表面";
type Requires = {
  roles: Family[];
  capability: Capability;
  events: string[];
  states: string[];
  slots: string[];
  conflicts: string[];
  effects: string[];
  handlerKinds: string[];
  cost: number;
};
const requirements: Record<string, Requires> = {
  "shared-hoverfill": {
    roles: ["分段选择", "标签页"],
    capability: "互斥状态",
    events: ["onClick"],
    states: ["aria-pressed", "aria-selected"],
    slots: ["button", "tab"],
    conflicts: ["motion", "color"],
    effects: ["selection"],
    handlerKinds: ["slide", "prism", "rubber"],
    cost: 1,
  },
  "pointer-spotlight": {
    roles: ["卡片", "按钮"],
    capability: "单操作面",
    events: ["onClick", "href"],
    states: [],
    slots: ["self"],
    conflicts: ["motion", "color"],
    effects: ["overlay"],
    handlerKinds: ["glow", "beam"],
    cost: 2,
  },
  "path-beam": {
    roles: ["卡片"],
    capability: "表面",
    events: [],
    states: [],
    slots: ["self"],
    conflicts: ["motion", "color", "radius"],
    effects: ["overlay"],
    handlerKinds: [],
    cost: 3,
  },
  "proximity-dock": {
    roles: ["工具栏", "导航"],
    capability: "独立工具",
    events: ["onClick", "href"],
    states: [],
    slots: ["button", "a"],
    conflicts: ["layout", "motion"],
    effects: ["transform"],
    handlerKinds: [],
    cost: 2,
  },
  "looping-rail": {
    roles: ["列表"],
    capability: "重复内容",
    events: ["onClick"],
    states: ["aria-pressed"],
    slots: ["button"],
    conflicts: ["layout", "motion", "crop"],
    effects: ["transform", "autoplay"],
    handlerKinds: [],
    cost: 3,
  },
  "number-settle": {
    roles: ["文本"],
    capability: "数值状态",
    events: [],
    states: [],
    slots: ["self"],
    conflicts: ["motion", "type"],
    effects: ["text"],
    handlerKinds: [],
    cost: 2,
  },
  "card-to-dialog": {
    roles: ["卡片", "按钮", "抽屉", "对话框"],
    capability: "模态触发",
    events: ["onClick", "onClose", "onCancel"],
    states: ["aria-expanded", "open", "aria-controls"],
    slots: ["button", "dialog"],
    conflicts: ["layout", "crop", "motion"],
    effects: ["transform", "overlay"],
    handlerKinds: [],
    cost: 3,
  },
  "staggered-entrance": {
    roles: ["列表"],
    capability: "重复内容",
    events: [],
    states: [],
    slots: ["article", "li", "div"],
    conflicts: ["motion", "layout"],
    effects: ["transform"],
    handlerKinds: ["reflow"],
    cost: 2,
  },
  "word-focus": {
    roles: ["文本"],
    capability: "非交互标题",
    events: [],
    states: [],
    slots: ["self"],
    conflicts: ["motion", "type"],
    effects: ["text"],
    handlerKinds: [],
    cost: 2,
  },
  "elastic-limit": {
    roles: ["其他", "表单"],
    capability: "拖动范围",
    events: ["onPointerDown", "onChange"],
    states: [],
    slots: ["self"],
    conflicts: ["motion", "layout"],
    effects: ["transform", "capture"],
    handlerKinds: [],
    cost: 2,
  },
  "glyph-resolution": {
    roles: ["文本"],
    capability: "非交互标题",
    events: ["onClick"],
    states: [],
    slots: ["button"],
    conflicts: ["motion", "type"],
    effects: ["text", "timer"],
    handlerKinds: [],
    cost: 3,
  },
};
const required = (id: string) =>
  requirements[id.replace(/^interaction-recipe\//, "")];
const labels: Record<string, string> = {
  motion: "动效",
  layout: "布局",
  color: "颜色",
  type: "字形",
  radius: "圆角",
  crop: "裁切",
};
function lockReason(
  t: Target,
  locks: Target[],
  props: string[],
  conflicts: string[],
) {
  if (
    locks.some(
      (v) =>
        v.selector === t.selector ||
        v.inside.includes(t.selector) ||
        v.ancestors.includes(t.selector) ||
        t.inside.includes(v.selector),
    )
  )
    return "目标包含锁定部件或位于锁定区域";
  const hit = conflicts.filter((c) => props.includes(c));
  return hit.length
    ? "与已锁定的" + hit.map((c) => labels[c] ?? c).join("、") + "冲突"
    : "";
}
function capability(t: Target, req: Requires): [Verdict, string] {
  const o = t.observed,
    m = t.meaning;
  if (!m || !o) return ["未知", "需要实测 DOM 与源码"];
  switch (req.capability) {
    case "互斥状态":
      if (
        !exclusive(t) ||
        o.marked !== o.buttons ||
        o.multiselect ||
        o.selected !== 1 ||
        o.controls !== o.buttons
      )
        return ["不通过", "需要一组有明确单选状态的同级按钮，不能接管独立操作"];
      if (!m.facts.includes("shared-owner"))
        return ["未知", "未确认同一状态控制选中表达式与点击回调"];
      return ["通过", "单选标记与 " + m.bindings.join("、") + " 状态回调吻合"];
    case "单操作面":
      if (o.nested || o.insideLink || o.controls > 1 || o.editable)
        return ["不通过", "内部有独立操作，不能合并操作面"];
      return o.focusable
        ? ["通过", "可独立聚焦的操作面"]
        : ["未知", "未发现键盘入口"];
    case "独立工具":
      return !o.multiselect && o.selected === 1 && o.marked === o.buttons
        ? ["不通过", "互斥选项不属于独立工具"]
        : o.controls >= 2
          ? ["通过", "存在独立操作"]
          : ["未知", "需要至少两个操作入口"];
    case "重复内容":
      return o.controls > 0 || t.groupKind === "cards" || m.slots.includes("li")
        ? ["通过", "有可分组的子项"]
        : ["未知", "无法确认重复项"];
    case "模态触发":
      return o.nested || (o.controls > 1 && !o.modal)
        ? ["不通过", "多个子操作不能共用整卡触发"]
        : o.trigger || o.modal
          ? ["通过", "存在模态或关联触发标记"]
          : ["未知", "未发现既有触发器与对话框关联"];
    case "数值状态":
      return ["未知", "未核实数值来源及连续更新，不读取业务值"];
    case "非交互标题":
      return /^h[1-6]$/.test(t.tag) && !o.controls
        ? ["通过", "标题没有交互子项"]
        : ["不通过", "仅适用于独立标题"];
    case "拖动范围":
      return o.role === "slider" && !o.editable
        ? ["通过", "已声明 slider 语义"]
        : ["不通过", "缺少可安全操作的滑块，不能接管表单"];
    case "表面":
      return o.editable
        ? ["不通过", "输入区不使用装饰光轨"]
        : ["通过", "存在表面图层"];
    case "定向开关":
      return ["未知", "缺少确认依据"];
  }
}
export function evaluate(
  id: string,
  t: Target,
  locks: Target[],
  props: string[],
  chosen: string[] = [],
): Match {
  const req = required(id);
  const recipe = recipes.find((r) => r.id === id);
  if (!req || !recipe) throw Error("配方缺少能力契约");
  const gates: Gate[] = [];
  const check = (area: string, status: Verdict, detail: string) =>
    gates.push({ area, status, detail });
  const obs = t.observed,
    m = t.meaning;
  const cap = capability(t, req);
  const applies = !!m && req.roles.includes(m.family);
  check(
    "语义",
    !m ? "未知" : applies ? "通过" : "不适用",
    !applies && req.capability === "互斥状态"
      ? "需要单选按钮或标签组，独立工具不可共用选择"
      : (m?.family ?? "未解析") + " · 要求 " + req.roles.join(" / "),
  );
  check("能力", ...cap);
  const lock = lockReason(t, locks, props, req.conflicts);
  check("锁定", lock ? "不通过" : "通过", lock || "无冲突的属性或部件锁");
  const events = dedup([
    ...(m?.events ?? []),
    ...(obs?.links || t.tag === "a" ? ["href"] : []),
  ]);
  const slots = dedup([
    "self",
    ...(m?.slots ?? []),
    ...(t.tag === "button" ? ["button"] : []),
    ...(obs?.modal ? ["dialog"] : []),
  ]);
  for (const [area, expects, found] of [
    ["事件", req.events, events],
    ["状态", req.states, m?.states ?? []],
    ["槽位", req.slots, slots],
  ] as const) {
    const ok = expects.some((v) => found.includes(v));
    check(
      area,
      !expects.length
        ? "不适用"
        : ok
          ? "通过"
          : area === "槽位"
            ? "不通过"
            : "未知",
      !expects.length
        ? "无前置要求"
        : ok
          ? "已找到 " + expects.filter((v) => found.includes(v)).join("、")
          : "待确认 " + expects.join(" / "),
    );
  }
  const unique = m?.confidence === "高" && !!m.definition;
  check(
    "源码定位",
    unique ? "通过" : "未知",
    unique
      ? "唯一定位 " + m.definition?.owner
      : m?.repeated
        ? "循环模板会影响多个实例，请选择列表"
        : "缺少唯一源码定位",
  );
  const collision = chosen.filter(
    (x) =>
      x !== id && required(x)?.effects.some((e) => req.effects.includes(e)),
  );
  check(
    "配方冲突",
    collision.length ? "不通过" : "通过",
    collision.length
      ? "与 " + collision.join("、") + " 争用同一图层或属性"
      : "当前组合无资源争用",
  );
  const restricted =
    !!obs?.editable ||
    !!obs?.insideLink ||
    (!!obs?.nested && req.capability !== "重复内容");
  check(
    "业务边界",
    restricted ? "不通过" : "通过",
    restricted ? "保留表单、链接与内部操作的独立性" : "不新增业务操作",
  );
  const keyboard =
    !!recipe.keyboard && (!req.events.length || !!obs?.focusable);
  check(
    "键盘",
    keyboard ? "通过" : "未知",
    keyboard ? recipe.keyboard : "没有验证可达焦点",
  );
  check(
    "减弱动态",
    recipe.reducedMotion ? "通过" : "未知",
    recipe.reducedMotion || "缺少退化策略",
  );
  const layout =
    !!obs &&
    ((obs.wraps && ["互斥状态", "独立工具"].includes(req.capability)) ||
      (obs.overflow && req.capability === "互斥状态"));
  check(
    "空间",
    !obs ? "未知" : layout ? "不通过" : "通过",
    layout
      ? "本组跨行或溢出，不能沿单行连续移动"
      : "当前视口 " +
          Math.round(t.bounds.width) +
          " × " +
          Math.round(t.bounds.height),
  );
  const third = registry[recipe.implementation.componentId];
  const available = new Set(m?.technologies);
  const missing =
    third?.deps.filter((d) => !available.has(d.name)).map((d) => d.name) ?? [];
  const react = available.has("react");
  check(
    "技术与许可",
    react ? "通过" : "未知",
    !react
      ? "无法确认 React 环境"
      : (third?.sourceAccess === "metadata-only" ? "上游仅元数据，" : "") +
          "使用宿主现有能力独立实现" +
          (missing.length ? "，不引入 " + missing.slice(0, 5).join("、") : ""),
  );
  const prohibitive =
    req.effects.some((key) => ["timer", "autoplay"].includes(key)) ||
    id.endsWith("/path-beam") ||
    id.endsWith("/word-focus");
  check(
    "实现边界",
    prohibitive ? "不通过" : "通过",
    prohibitive
      ? "需要定时器、循环或关键帧，超出源码轨当前限制"
      : "限作用域样式与局部事件",
  );
  const verdict: Verdict =
    !applies && m
      ? "不适用"
      : gates.some((g) => g.status === "不通过")
        ? "不通过"
        : gates.some((g) => g.status === "未知")
          ? "未知"
          : "通过";
  const linked = [...handlers.values()]
    .filter(
      (h) =>
        req.handlerKinds.includes(h.kind) &&
        !lockReason(t, locks, props, h.conflicts) &&
        handlerFits(h, t),
    )
    .map((h) => h.id);
  const priority =
    verdict === "通过"
      ? Math.max(
          1,
          100 -
            req.cost * 5 +
            (linked.length ? 2 : 0) +
            (obs?.events.changes ? 2 : 0),
        )
      : 0;
  return {
    id,
    gates,
    verdict,
    priority,
    handlers: linked,
    needs: [req.capability, ...req.events, ...req.states, ...req.slots],
    checks: recipe.acceptance,
    plan:
      verdict === "通过"
        ? linked.length
          ? "可从关联组件试用，完整行为需源码复验"
          : "仅源码轨，保留原结构并逐项复验"
        : verdict === "不适用"
          ? gates[0]!.detail
          : gates.find((g) => g.status === verdict)!.detail,
  };
}
function handlerFits(h: Handler, t: Target) {
  if (h.group === "segments")
    return exclusive(t) && t.meaning?.facts.includes("shared-owner");
  if (h.group === "button") return t.tag === "button";
  if (h.group === "cards") return t.groupKind === "cards" || t.role === "list";
  return t.groupKind === h.group;
}
export function analysisOf(
  t: Target,
  locks: Target[],
  props: string[],
  methods: string[],
): Analysis | undefined {
  if (!t.meaning) return;
  return {
    meaning: t.meaning,
    observed: t.observed,
    matches: recipes
      .map((r) => evaluate(r.id, t, locks, props, methods))
      .sort((a, b) => b.priority - a.priority),
  };
}
export function guard(
  id: string,
  t: Target,
  locks: Target[],
  props: string[],
  methods: string[] = [],
) {
  if (id.startsWith("interaction-recipe/")) {
    if (!required(id)) return "未登记的配方";
    const result = evaluate(id, t, locks, props, methods);
    return result.verdict === "通过"
      ? ""
      : result.verdict + " · " + result.plan;
  }
  const handler = handlers.get(id);
  const conflict = lockReason(t, locks, props, handler?.conflicts ?? []);
  if (conflict) return conflict;
  if (handler?.group === "segments") {
    if (
      !exclusive(t) ||
      t.observed?.multiselect ||
      t.observed?.marked !== t.observed?.buttons
    )
      return "需要单选状态的同级按钮，不能接管其他操作";
    if (t.observed?.wraps || t.observed?.overflow)
      return "选项跨行或溢出，请先整理布局";
    if (
      t.meaning?.confidence !== "高" ||
      t.observed?.editable ||
      t.observed?.nested ||
      t.observed?.buttons !== t.observed?.controls
    )
      return "选区包含独立操作，或定位证据不足，不能共享选中状态";
    if (!t.meaning?.facts.includes("shared-owner"))
      return "未知 · 未能确认单选状态与原业务回调的对应关系";
  }
  if (handler?.group === "button" && t.tag !== "button")
    return "需要独立按钮，不能替代容器";
  return "";
}
export function compareReference(id: string, t: Target) {
  const p = policies[id];
  if (!p) return [];
  const policy = permission(id);
  const declared = dedup([
    ...p.dependencies,
    ...(policy.dependencyEvidence ?? []).map((d) => d.name),
  ]);
  const absent = declared.filter(
    (name) => !t.meaning?.technologies.includes(name),
  );
  return [
    "现有 " +
      (t.meaning?.family ?? "部件") +
      " · " +
      (t.meaning?.definition?.owner ?? "定义待核实") +
      "；参考 " +
      p.title,
    policy.access === "metadata-only"
      ? "仅借鉴行为，禁止带入实现"
      : "许可允许本机源码参考，保留原业务事件",
    !declared.length
      ? "没有声明外部依赖"
      : absent.length
        ? "项目未确认 " +
          absent.slice(0, 6).join("、") +
          "，沿用既有技术栈，不自动安装"
        : "所声明的依赖名在项目中可见，版本仍需核实",
  ];
}
