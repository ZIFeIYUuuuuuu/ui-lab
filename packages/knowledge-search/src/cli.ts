import { readFile } from "node:fs/promises";
import type { ScanResult } from "@ui-lab/contracts";
import { parseArgs } from "node:util";
import { analyzeDirections, kinds, loadKnowledgeSearch, projectContext, type Kind, type Purpose, type Query } from "./index.ts";

try {
  const [command, ...args] = process.argv.slice(2);
  const engine = await loadKnowledgeSearch();
  let output: unknown;
  if (command === "get") output = engine.get(args[0]);
  else if (command === "source") output = await engine.readComponentSource(args[0]);
  else if (command === "analyze") {
    const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
      report: { type: "string" }, selected: { type: "string" }, "component-type": { type: "string" },
      purpose: { type: "string" }, business: { type: "string" }, "no-semantic": { type: "boolean" },
      "no-motion": { type: "boolean" }, license: { type: "string", multiple: true },
    } });
    if (!values.report || !values.selected) throw new Error("analyze 需要 report 和 selected");
    output = await analyzeDirections(engine, {
      report: JSON.parse(await readFile(values.report, "utf8")) as ScanResult,
      selection: { componentId: values.selected, componentType: values["component-type"],
        purpose: values.purpose as Purpose | undefined, businessDescription: values.business },
      goal: positionals.join(" "), licenses: values.license as Query["licenses"],
      allowMotion: !values["no-motion"], semantic: !values["no-semantic"],
    });
  } else if (command === "search") {
    const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
      kind: { type: "string", multiple: true }, "component-type": { type: "string" }, capability: { type: "string", multiple: true },
      framework: { type: "string" }, styling: { type: "string" }, license: { type: "string", multiple: true },
      "license-status": { type: "string", multiple: true }, source: { type: "string", multiple: true },
      evidence: { type: "string", multiple: true }, review: { type: "string" }, limit: { type: "string" },
      "require-source": { type: "boolean" },
      report: { type: "string" }, selected: { type: "string" }, purpose: { type: "string" }, business: { type: "string" }, "no-semantic": { type: "boolean" }, lexical: { type: "boolean" },
    } });
    if (values.kind?.some((kind) => !kinds.includes(kind as Kind))) throw new Error("未知知识类型");
    const limit = values.limit === undefined ? undefined : Number(values.limit);
    if (limit !== undefined && (!Number.isInteger(limit) || limit < 1 || limit > 100)) throw new Error("limit 必须为 1 至 100 的整数");
    const query: Query = {
      text: positionals.join(" "), kinds: values.kind as Query["kinds"], componentType: values["component-type"],
      capabilities: values.capability, framework: values.framework, styling: values.styling,
      licenses: values.license as Query["licenses"], licenseStatuses: values["license-status"] as Query["licenseStatuses"],
      sourceIds: values.source, evidenceLevels: values.evidence as Query["evidenceLevels"],
      reviewStatus: values.review as Query["reviewStatus"], limit, requireSource: values["require-source"],
    };
    if (!!values.report !== !!values.selected) throw new Error("report 和 selected 必须同时提供");
    if (values.lexical && values.report) throw new Error("关键词基线与项目排序请分别运行");
    const context = values.report ? projectContext(JSON.parse(await readFile(values.report, "utf8")) as ScanResult, {
      componentId: values.selected!, componentType: values["component-type"], purpose: values.purpose as Purpose | undefined,
      businessDescription: values.business,
    }) : undefined;
    output = values.lexical ? engine.search(query) : await engine.searchHybrid(query, { semantic: !values["no-semantic"], context });
  } else throw new Error("用法：knowledge-search search|get|source|analyze");
  console.log(JSON.stringify(output ?? null, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
