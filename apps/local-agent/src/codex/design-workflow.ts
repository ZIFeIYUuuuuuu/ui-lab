import { readFile } from "node:fs/promises";
import type { DesignAnalysisRequest, DesignAnalysisResult, DesignToolCall, ScanResult } from "@ui-lab/contracts";
import { toolNames } from "@ui-lab/mcp-server";
import type { AuthorizedRoot } from "../scanner/files.ts";
import { connectDesignCodex } from "./design-connection.ts";
import { inspectDesignSource } from "./design-source.ts";
import { watchTurn } from "./event-bridge.ts";
import { asRecord } from "./protocol.ts";

const text = { type: "string" };
const attribution = ["ORIGINAL_PRACTICE", "PRINCIPLE_DERIVED", "AI_EXPLORATION"] as const;
const object = (properties: object) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const array = (items: object) => ({ type: "array", items });
const schema = object({
  assessment: text,
  motionRecommendation: { type: "string", enum: ["static", "conditional", "motion"] },
  options: array(object({
    title: text, attribution: { type: "string", enum: attribution.slice(1) }, recommendation: text,
    rationale: text, applicability: text, tradeOffs: text, validation: text,
    citations: array(object({ id: text, attribution: { type: "string", enum: attribution } })),
  })),
  rejected: array(text), unknowns: array(text),
});

type Evidence = DesignAnalysisResult["evidence"][number] & { level?: string };

function extractEvidence(tool: string, value: Record<string, unknown>): Evidence[] {
  const entries = tool === "analyze_design_options" && Array.isArray(value.directions)
    ? value.directions.flatMap((direction) => asRecord(direction)?.sourceReferences ?? [])
    : Array.isArray(value.results) ? value.results : [value];
  return entries.flatMap((entry) => {
    const item = asRecord(entry);
    if (!item) return [];
    const id = item.knowledgeId ?? item.recipeId ?? item.componentId ?? item.id;
    if (typeof id !== "string") return [];
    const title = item.title ?? item.name ?? id;
    const locations = item.locations ?? item.provenance ?? item.sourceReferences;
    const fallback = item.officialDocumentationUrl ?? item.documentationUrl;
    return [{
      id, title: typeof title === "string" ? title : id,
      locations: Array.isArray(locations) ? locations : typeof fallback === "string" ? [{ url: fallback }] : [],
      level: typeof item.evidenceLevel === "string" ? item.evidenceLevel : undefined,
      reviewStatus: typeof item.reviewStatus === "string" ? item.reviewStatus : undefined,
    }];
  });
}

export async function runDesignAnalysis(root: AuthorizedRoot, report: ScanResult, request: DesignAnalysisRequest, abort: AbortSignal) {
  const signal = AbortSignal.any([abort, AbortSignal.timeout(220_000)]);
  const selection = report.projectId === request.projectId && report.components.find(({ id }) => id === request.componentId);
  if (!selection || !["custom", "page"].includes(selection.kind)) throw new Error("请从当前已授权扫描选择项目组件。");
  const goal = request.goal.trim();
  if (!goal || goal.length > 1200) throw new Error("设计目标需要在 1 到 1200 字之间。");
  const source = await inspectDesignSource(root, selection, signal);
  const guidance = await readFile(new URL("../../../../knowledge/agent-guidelines/design-intelligence.md", import.meta.url), "utf8");
  const projectScope: ScanResult = { ...report, components: [selection], routes: [], tokens: [], codex: undefined };
  const connection = await connectDesignCodex({ report: projectScope, selectedId: selection.id }, signal, guidance);
  const { client, threadId, version } = connection;
  const calls: DesignToolCall[] = [];
  const evidence = new Map<string, Evidence>();
  const watcher = watchTurn(client, threadId);
  const unsubscribe = client.subscribe(({ method, params }) => {
    if (method !== "item/completed") return;
    const event = asRecord(params);
    const item = asRecord(event?.item);
    if (event?.threadId !== threadId || item?.type !== "mcpToolCall" || item.server !== "ui_lab"
      || typeof item.id !== "string" || typeof item.status !== "string"
      || typeof item.tool !== "string" || !toolNames.some((name) => name === item.tool)) return;
    const envelope = asRecord(asRecord(item.result)?.structuredContent);
    const data = envelope?.ok === true ? asRecord(envelope.data) : undefined;
    const citations = data ? extractEvidence(item.tool, data) : [];
    for (const record of citations) {
      const previous = evidence.get(record.id);
      if (!previous || record.locations.length > previous.locations.length) evidence.set(record.id, record);
    }
    const errorCode = asRecord(envelope?.error)?.code;
    calls.push({ id: item.id, ...typeof errorCode === "string" ? { errorCode } : {}, tool: item.tool, status: data && item.status === "completed" ? "completed" : "failed",
      durationMs: typeof item.durationMs === "number" ? item.durationMs : null, evidenceIds: citations.map(({ id }) => id) });
  });

  try {
    const context = {
      projectId: report.projectId, componentId: selection.id, componentType: request.componentType ?? null,
      source, observedReferences: selection.usageCount,
      observedRoutes: [...new Set(selection.usages.flatMap(({ routes }) => routes))].slice(0, 15),
      frameworks: report.manifest.frameworks, styling: report.manifest.styling, goal,
    };
    const { turn } = await client.request("turn/start", {
      threadId, input: [{ type: "text", text: JSON.stringify(context), text_elements: [] }], outputSchema: schema,
    }, signal);
    const output = JSON.parse(await watcher.result(turn.id, connection.exited, signal)) as Pick<DesignAnalysisResult, "assessment" | "motionRecommendation" | "options" | "rejected" | "unknowns">;
    if (typeof output.assessment !== "string" || !["static", "conditional", "motion"].includes(output.motionRecommendation)
      || !Array.isArray(output.options) || !Array.isArray(output.rejected)
      || !Array.isArray(output.unknowns) || !calls.some(({ status }) => status === "completed")) {
      throw new Error("Codex 没有返回可验证的 MCP 设计分析。");
    }
    const unknowns = [...output.unknowns];
    const options = output.options.slice(0, 5).flatMap((option) => {
      const citations = option.citations.filter(({ id, attribution: label }) => {
        const record = evidence.get(id);
        return record && record.locations.length > 0 && (label !== "ORIGINAL_PRACTICE" || record.level === label);
      });
      if (!citations.length && option.attribution === "PRINCIPLE_DERIVED") {
        unknowns.push("一条方案未提供有效的本次工具证据，已排除。");
        return [];
      }
      return [{ ...option, citations }];
    });
    const result: DesignAnalysisResult = {
      assessment: output.assessment, motionRecommendation: output.motionRecommendation, options, rejected: output.rejected, unknowns, version, calls,
      component: { name: source.name, relativePath: source.relativePath, line: source.line, contentHash: source.contentHash },
      evidence: [...evidence.values()].filter(({ id }) => options.some(({ citations }) => citations.some((citation) => citation.id === id))),
    };
    return result;
  } finally {
    unsubscribe();
    watcher.unsubscribe();
    await connection.close();
  }
}
