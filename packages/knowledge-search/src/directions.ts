import type { ScanResult } from "@ui-lab/contracts";
import type { EvidenceLevel } from "@ui-lab/design-knowledge";
import type { loadKnowledgeSearch } from "./index.ts";
import { projectContext, type Selection } from "./project.ts";
import type { Query, SearchRecord } from "./schema.ts";

type Engine = Awaited<ReturnType<typeof loadKnowledgeSearch>>;
type Evidence = Pick<SearchRecord, "id" | "name" | "provenance" | "sourceIds" | "evidenceLevel" | "reviewStatus">;

export interface DirectionRequest {
  report: ScanResult;
  selection: Selection;
  goal: string;
  licenses?: Query["licenses"];
  allowMotion?: boolean;
  semantic?: boolean;
}

export interface Direction {
  id: string;
  title: string;
  problem: string;
  changes: { interaction: string; visual: string };
  implementation: { mode: "retain-existing"; references: Array<{
    id: string; license: NonNullable<SearchRecord["license"]>;
    compatibility: ReturnType<Engine["assess"]>; provenance: SearchRecord["provenance"];
  }> };
  appliesWhen: string;
  unsuitableWhen: string;
  tradeoffs: string[];
  accessibility: string[];
  acceptance: string[];
  claims: { statement: string; evidenceLevel: EvidenceLevel; evidenceIds: string[] }[];
  evidence: Evidence[];
}

const grounded = "PRINCIPLE_DERIVED";
const clarification = "由只读上下文和来源组合推导，实施需要核对真实界面。";
const hierarchySearch = { text: "Card 视觉主次 字重 对比", sourceIds: ["refactoring-ui-book"], kinds: ["principle", "pattern"] } satisfies Query;
const layoutSearch = { text: "Card 间距 max-width 响应式 布局", sourceIds: ["refactoring-ui-book"], kinds: ["recipe", "principle", "quality-rule"] } satisfies Query;
const hoverSearch = { text: "HoverFill 悬浮填充 轻量按钮 反馈", sourceIds: ["wxad"], kinds: ["interaction"] } satisfies Query;
const motionSearch = { text: "高频入口 减少过渡 交互判断", sourceIds: ["emil"], kinds: ["principle"] } satisfies Query;

function buildDirection(id: string, evidence: Evidence[], implementation: Direction["implementation"],
  content: Omit<Direction, "id" | "evidence" | "implementation" | "claims">): Direction {
  return {
    id, ...content, evidence, implementation,
    claims: [{ statement: `${content.changes.interaction} ${content.changes.visual} ${clarification}`,
      evidenceLevel: grounded, evidenceIds: evidence.map(({ id }) => id) },
    { statement: `适用边界：${content.appliesWhen} ${content.unsuitableWhen}`,
      evidenceLevel: grounded, evidenceIds: evidence.map(({ id }) => id) }],
  };
}

export async function analyzeDirections(engine: Engine, request: DirectionRequest) {
  const context = projectContext(request.report, request.selection);
  const directions: Direction[] = [];
  const excluded: Array<{ id: string; reasons: string[] }> = [];
  const evidenceGaps: string[] = [...context.unknowns];
  if (context.componentType !== "card") {
    evidenceGaps.push("当前方向融合覆盖 Card。其他类型可使用统一搜索查询证据。");
    return { context, directions, excluded, evidenceGaps, semantic: null };
  }

  const options = { semantic: request.semantic ?? true, context };
  const componentSearch = { text: "Card 聚光 鼠标跟随 层级", kinds: ["component" as const], componentType: "card", limit: 15 };
  const decorationSearch = { text: "聚光 鼠标跟随", kinds: ["component" as const], componentType: "decoration", capabilities: ["spotlight"] };
  const [registry, decorations, hierarchy, layout, hover, motion] = await Promise.all(
    [componentSearch, decorationSearch, hierarchySearch, layoutSearch, hoverSearch, motionSearch]
      .map((query) => engine.searchHybrid({ ...query, limit: ("limit" in query ? query.limit : 15) }, options)),
  );
  excluded.push(...registry.excluded, ...decorations.excluded);
  const parts = [...registry.hits, ...decorations.hits].filter(({ record }) => record.componentTypes.includes("card")
    || record.capabilities.includes("spotlight"));
  const allowedLicenses = request.licenses ?? ["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause"];
  const references: Direction["implementation"]["references"] = [];
  for (const { record, compatibility } of parts) {
    if (!record.license || !allowedLicenses.includes(record.license.id) || record.sourceAccess !== "allowed") {
      excluded.push({ id: record.id, reasons: ["授权与源码可用性不满足当前实现筛选"] });
      continue;
    }
    if (record.id === "shadcn-ui/card") {
      references.push({ id: record.id, license: record.license, compatibility, provenance: record.provenance });
    }
  }
  if (!references.length) evidenceGaps.push("筛选后没有可作基础替换参考的 Card，以下方向沿用现有组件。");
  const implementation = { mode: "retain-existing" as const, references };

  function evidenceOf(...requests: Array<{ hits: typeof hierarchy.hits; pick: string[] }>): Evidence[] {
    return requests.flatMap(({ hits, pick }) => pick.flatMap((id) => {
      const item = hits.find(({ record }) => record.id === id)?.record;
      if (!item?.provenance.length) {
        evidenceGaps.push(`未召回可核查的支持项 ${id}`);
        return [];
      }
      const { name, provenance, sourceIds, evidenceLevel, reviewStatus } = item;
      return [{ id, name, provenance, sourceIds, evidenceLevel, reviewStatus }];
    }));
  }

  const hierarchyEvidence = evidenceOf({
    hits: hierarchy.hits, pick: ["principle/book-size-weight", "pattern/book-hierarchy"],
  });
  if (hierarchyEvidence.length === 2) directions.push(buildDirection("reading-hierarchy", hierarchyEvidence, implementation, {
    title: "从标题到操作的阅读层级",
    problem: "标题、描述与内容同等醒目时，用户难以快速定位这张卡的主题。",
    changes: { interaction: "维持现有触发方式与读序。", visual: "用字重和对比度建立标题与描述层级，保留关联控件的可辨识状态。" },
    appliesWhen: "内容含可区分的主题和辅助说明。",
    unsuitableWhen: "并列数据本来等权且需要逐项比较。",
    tradeoffs: ["降低辅助文字重量后需实测对比度；维持标签的完整信息。"],
    accessibility: ["核对明暗主题的文字对比，保持语义标题和可见焦点。"],
    acceptance: ["在灰阶截图中仍能指出标题和主要任务；长描述不遮挡动作。"],
  }));

  const layoutEvidence = evidenceOf({
    hits: layout.hits, pick: ["recipe/book-card-spacing-depth", "principle/book-grid-width", "quality-rule/book-responsive-width"],
  });
  if (layoutEvidence.length === 3) directions.push(buildDirection("responsive-groups", layoutEvidence, implementation, {
    title: "窄屏重排内容组",
    problem: "卡内组件或说明过长时，桌面的并列排法容易在窄容器中拥挤。",
    changes: { interaction: "保持数据与控件行为，窄屏按任务顺序换行。", visual: "把标题区、辅助文字和内容区分组，分别校准内距、组间距和可用宽度。" },
    appliesWhen: "卡片在窄、中、宽布局中复用，内容较长或存在不同类型的子控件。",
    unsuitableWhen: "固定列宽对齐是同一视图的关键比较条件，重排会破坏对照。",
    tradeoffs: ["换行后内容高度可能不同；保留能表达分组的必要边界。"],
    accessibility: ["确保视觉重排与 DOM 读序一致，测试文本放大和键盘换行顺序。"],
    acceptance: ["比较窄中宽视口、长标题与实际控件，检查溢出、断行、组间距。"],
  }));

  if (context.purposeBasis === "caller" && (context.purpose === "controls" || context.purpose === "navigation")) {
    const interaction = evidenceOf({ hits: hover.hits, pick: ["interaction/hover-fill"] },
      { hits: motion.hits, pick: ["principle/frequent-actions"] });
    if (interaction.length === 2) directions.push(buildDirection("scoped-feedback", interaction, implementation, {
      title: context.purpose === "controls" ? "把反馈留在卡内控件" : "让入口反馈与导航语义一致",
      problem: "整卡和内部操作同时反馈时，容易让用户误以为所有区域都会执行同一操作。",
      changes: {
        interaction: context.purpose === "controls"
          ? "卡片容器维持静态。只对有明确点击语义的内部控件提供独立的悬停、按压和焦点反馈。"
          : "让当前目标入口有明确的键盘与指针反馈。仅在确认同级入口相邻且用途等价后，比较共享背景。",
        visual: request.allowMotion === false
          ? "采用即时颜色或边界变化；保留默认焦点环。"
          : "从克制的底色反馈开始。对高频操作优先即时反馈；只有经过对照验证再加入短过渡。",
      },
      appliesWhen: "存在可确认的控件或入口，且其点击目标能从业务语义清楚识别。",
      unsuitableWhen: "容器展示只读指标、控件不属于同一任务，或反馈需要依赖鼠标来传达关键状态。",
      tradeoffs: ["多控件需要独立管理反馈，组间保留状态隔离。"],
      accessibility: ["验证键盘焦点、触屏和减弱动效；背景层不接管事件或焦点。"],
      acceptance: ["逐个用鼠标、键盘和触屏操作，确认容器未产生虚假点击暗示。"],
    }));
  } else if (context.purpose === "information" && context.purposeBasis === "caller") {
    excluded.push({ id: "scoped-feedback", reasons: ["已确认是只读信息卡，悬停填充及点击反馈会暗示可操作"] });
  } else {
    evidenceGaps.push("未确认整卡与内部控件的交互语义，暂停添加操作反馈方向。");
  }
  if (directions.some(({ evidence }) => evidence.some(({ reviewStatus }) => reviewStatus === "PENDING_REVIEW"))) {
    evidenceGaps.push("部分知识有原始定位并处于待人工复核，适合作为有条件的设计依据。");
  }
  const goal = request.goal.trim();
  if (goal && /响应式|移动|窄屏|layout|responsive/iu.test(goal)) {
    directions.sort((a, b) => Number(b.id === "responsive-groups") - Number(a.id === "responsive-groups"));
  }
  return { context, goal, directions, excluded, evidenceGaps, semantic: registry.semantic };
}
