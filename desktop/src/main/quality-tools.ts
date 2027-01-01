import { z } from "zod";
import type { ScanView } from "../shared/scan";
import { EvidenceGraph } from "./evidence-graph";
import { methods, librarySource } from "./materials";
import { permission, policies, registry, recipes, checked } from "./resources";
import { sha } from "./paths";
const key = z.string().trim().min(1).max(180),
  limit = z.number().int().min(1).max(25).default(10);
const query = z.string().trim().min(1).max(320);
const list = z.array(key).max(20).optional();
const componentId = key,
  recipeId = key,
  projectId = key;
function tool(description: string, fields: z.ZodRawShape) {
  return { description, schema: z.object(fields).strict() };
}
const contracts = {
  search_components: tool("查找本地组件与上游元数据，返回许可及依赖线索。", {
    query,
    category: key.optional(),
    capabilities: list,
    framework: list,
    styling: key.optional(),
    visualTags: list,
    interactionTags: list,
    licenseFilter: list,
    limit,
  }),
  get_component: tool("按组件 ID 查看来源、版本与可用范围。", { componentId }),
  get_component_source: tool(
    "只读取已授权的本地参考组件及已登记文件，不提供宿主实现。",
    {
      componentId,
      filePath: key.optional(),
      includeDependencies: z.boolean().optional(),
    },
  ),
  search_design_knowledge: tool("检索本机规则与动效术语，附来源和审阅状态。", {
    query,
    componentType: key.optional(),
    knowledgeKinds: list,
    sourceIds: list,
    evidenceLevels: list,
    limit,
  }),
  get_design_recipe: tool("查询设计知识中的配方、出处与关联。", {
    recipeId,
    componentType: key.optional(),
    registryComponentId: key.optional(),
  }),
  search_interaction_recipes: tool("按设计意图及角色查询交互配方。", {
    query: query.optional(),
    componentType: key.optional(),
    limit,
  }),
  get_interaction_recipe: tool("读取交互状态机、使用限制和验收条件。", {
    recipeId,
  }),
  check_component_compatibility: tool(
    "对照已授权项目的依赖与选区检查组件兼容性。",
    { componentId, projectId },
  ),
  analyze_design_options: tool(
    "对照当前获授权的选区，返回可采用和应排除的方向与证据。",
    {
      projectId,
      componentName: key,
      componentType: key,
      userGoal: query,
      componentPurpose: key.optional(),
      projectConstraints: list,
      limit,
    },
  ),
};
export const toolSpecs = Object.entries(contracts).map(([name, spec]) => ({
  name,
  description: spec.description,
  inputSchema: z.toJSONSchema(spec.schema),
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: false,
    idempotentHint: true,
  },
}));
type Rule = {
  id: string;
  name: string;
  kind: string;
  summary: string;
  componentTypes: string[];
  reviewStatus: string;
  evidenceLevel: string;
  sourceReferences: {
    author: string;
    section: string;
    sourceId: string;
    locator: string;
  }[];
};
const rules: Rule[] = JSON.parse(checked("catalog/knowledge-index.json"));
const norm = (v: string) =>
  v
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");
function component(id: string) {
  if (Object.hasOwn(policies, id)) {
    const c = policies[id]!;
    return {
      id,
      name: c.title,
      en: c.en,
      category: id.split("/")[0],
      summary: c.summary,
      license: c.source.license,
      framework: "React",
      access: permission(id).access,
      dependencies: c.dependencies,
      upstream: c.source.upstreamUrl,
      related: c.related,
    };
  }
  const remote = id.replace(/^registry\//, "");
  if (!Object.hasOwn(registry, remote)) return;
  const c = registry[remote]!;
  return {
    id: "registry/" + remote,
    name: c.name,
    en: c.name,
    category: c.category,
    summary: c.description,
    license: c.license,
    framework: "React",
    access: "metadata-only",
    dependencies: c.deps.map((d) => d.name),
    upstream: c.documentationUrl,
    version: c.upstreamVersion,
    revision: c.sourceCommit,
  };
}
const forbidden = () => {
  throw Error("FORBIDDEN");
};
const missing = () => {
  throw Error("NOT_FOUND");
};
function evidence(r: Rule) {
  return {
    id: r.id,
    title: r.name,
    kind: r.kind,
    summary: r.summary,
    review: r.reviewStatus,
    level: r.evidenceLevel,
    citations: r.sourceReferences.map((s) => ({
      source: s.sourceId,
      author: s.author,
      section: s.section,
      locator: s.locator,
    })),
  };
}
export function lookupTool(
  name: string,
  input: unknown,
  scope: ScanView & { blocks?: Record<string, string> },
  graph: EvidenceGraph,
  source: boolean,
) {
  if (!Object.hasOwn(contracts, name)) throw Error("UNKNOWN_TOOL");
  const parsed =
    contracts[name as keyof typeof contracts].schema.safeParse(input);
  if (!parsed.success) throw Error("INVALID_ARGUMENTS");
  const args = parsed.data as Record<string, unknown>;
  const text = (k: string) =>
    typeof args[k] === "string" ? String(args[k]) : "";
  const values = (k: string) =>
    Array.isArray(args[k]) ? (args[k] as string[]) : [];
  const cap = Number(args.limit ?? 10);
  const project = scope.report,
    selection = scope.selection;
  if (args.projectId !== undefined && args.projectId !== project.project)
    forbidden();
  const id = text("componentId"),
    recipe = text("recipeId");
  const phrase = norm(text("query"));
  const related = (key: string) =>
    [...(graph.links.get(key) ?? [])]
      .slice(0, 16)
      .map(([id, reason]) => ({ id, reason }));
  const matches = (key: string, ...v: string[]) =>
    !phrase ||
    norm(v.join(" ")).includes(phrase) ||
    graph.labels.get(key)?.includes(phrase);
  switch (name) {
    case "search_components": {
      const hits = [];
      for (const row of graph.nodes.values()) {
        if (
          !["组件", "上游"].includes(row.kind) ||
          !matches(row.id, row.title, row.summary, row.id)
        )
          continue;
        const c = component(row.id)!;
        if (text("category") && text("category") !== c.category) continue;
        if (
          values("licenseFilter").length &&
          !values("licenseFilter").includes(c.license)
        )
          continue;
        if (
          values("framework").length &&
          !values("framework").includes(c.framework)
        )
          continue;
        if (
          ![
            ...values("visualTags"),
            ...values("interactionTags"),
            ...values("capabilities"),
            text("styling"),
          ].every(
            (tag) => !tag || graph.labels.get(row.id)?.includes(norm(tag)),
          )
        )
          continue;
        hits.push(c);
        if (hits.length >= cap) break;
      }
      return { items: hits };
    }
    case "get_component":
      return { item: component(id) ?? missing(), links: related(id) };
    case "get_component_source": {
      if (
        !source ||
        !Object.hasOwn(policies, id) ||
        permission(id).access !== "local-reference"
      )
        return forbidden();
      const p = policies[id]!,
        file = text("filePath") || p.entry;
      if (!Object.hasOwn(p.files, file)) return forbidden();
      const result = librarySource(id);
      if (result.policy.access !== "local-reference") return forbidden();
      const selected = result.sources.filter(
        (f) => f.file === file || args.includeDependencies === true,
      );
      if (
        !selected.some((f) => f.file === file) ||
        selected.some((f) => p.files[f.file] !== f.sha256)
      )
        return forbidden();
      return {
        id,
        name: result.name,
        source: result.source,
        license: result.license,
        files: selected,
        notice: "仅供核对本地参考，保留对应许可和作者声明，禁止自动移植。",
      };
    }
    case "search_design_knowledge": {
      const hits = [];
      for (const m of methods) {
        if (
          m.id.startsWith("interaction-recipe/") ||
          !matches(m.id, m.title, m.summary, m.explain)
        )
          continue;
        const r = rules.find((e) => e.id === m.rule);
        if (
          !r ||
          (text("componentType") && !m.types.includes(text("componentType")))
        )
          continue;
        if (
          values("sourceIds").length &&
          !r.sourceReferences.some((s) =>
            values("sourceIds").includes(s.sourceId),
          )
        )
          continue;
        if (
          values("knowledgeKinds").length &&
          !values("knowledgeKinds").includes(r.kind)
        )
          continue;
        if (
          values("evidenceLevels").length &&
          !values("evidenceLevels").includes(r.evidenceLevel)
        )
          continue;
        hits.push({
          id: m.id,
          name: m.title,
          use: m.scene,
          avoid: m.pitfall,
          rule: evidence(r),
        });
        if (hits.length >= cap) break;
      }
      return { items: hits };
    }
    case "get_design_recipe": {
      const r = rules.find((v) => v.id === recipe && v.kind === "recipe");
      if (!r) return missing();
      return {
        item: evidence(r),
        links: related(recipe),
        types: r.componentTypes,
      };
    }
    case "search_interaction_recipes":
      return {
        items: recipes
          .filter(
            (r) =>
              (!text("componentType") ||
                r.componentType === text("componentType")) &&
              matches(r.id, r.name, r.id, r.goal, r.trigger),
          )
          .slice(0, cap)
          .map((r) => ({
            id: r.id,
            name: r.name,
            goal: r.goal,
            role: r.componentType,
            applicability: r.applicability,
          })),
      };
    case "get_interaction_recipe": {
      const { implementation, ...r } =
        recipes.find((v) => v.id === recipe) ?? missing();
      return {
        item: r,
        component: implementation.componentId,
        links: related(recipe),
      };
    }
    case "check_component_compatibility": {
      const c = component(id) ?? missing();
      const requires = c.dependencies.filter(
        (d) => !project.dependencies.some((x) => x.name === d),
      );
      const relevant = selection?.matches
        .filter((m) => m.handlers.includes(id))
        .map((m) => m.id);
      return {
        component: c,
        missingDependencies: requires,
        scope: project.key,
        eligibleRecipes: relevant ?? [],
        status: scope.blocks?.[id]
          ? "不通过"
          : !selection
            ? "未知"
            : relevant?.length
              ? "可参考行为"
              : "需独立确认",
        restriction: scope.blocks?.[id],
        sourceAvailable: source && c.access === "local-reference",
      };
    }
    case "analyze_design_options": {
      const m = selection?.meaning;
      if (!m || !selection) return missing();
      if (
        ![m.definition?.owner, m.family].includes(text("componentName")) ||
        ![m.family, selection.observed?.role]
          .filter(Boolean)
          .includes(text("componentType"))
      )
        return forbidden();
      return {
        scope: project.key,
        component: m.family,
        owner: m.definition?.owner,
        location: m.definition
          ? { line: m.definition.line, digest: m.definition.digest }
          : undefined,
        evidence: m.evidence.slice(1),
        unknown: m.unknown,
        goalDigest: sha(text("userGoal")),
        keepOriginal: true,
        options: selection.matches
          .filter((x) => x.verdict === "通过")
          .slice(0, cap)
          .map((x) => ({
            id: x.id,
            plan: x.plan,
            checks: x.checks,
            attribution: "PRINCIPLE_DERIVED",
          })),
        excluded: selection.matches
          .filter((x) => x.verdict !== "通过")
          .map((x) => ({ id: x.id, reason: x.plan, status: x.verdict })),
      };
    }
    default:
      throw Error("UNKNOWN_TOOL");
  }
}
