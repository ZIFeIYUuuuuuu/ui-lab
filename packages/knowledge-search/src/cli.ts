import { parseArgs } from "node:util";
import { kinds, loadKnowledgeSearch, type Kind, type Query } from "./index.ts";

try {
  const [command, ...args] = process.argv.slice(2);
  const engine = await loadKnowledgeSearch();
  let output: unknown;
  if (command === "get") output = engine.get(args[0]);
  else if (command === "source") output = await engine.readComponentSource(args[0]);
  else if (command === "search") {
    const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
      kind: { type: "string", multiple: true }, "component-type": { type: "string" }, capability: { type: "string", multiple: true },
      framework: { type: "string" }, styling: { type: "string" }, license: { type: "string", multiple: true },
      "license-status": { type: "string", multiple: true }, source: { type: "string", multiple: true },
      evidence: { type: "string", multiple: true }, review: { type: "string" }, limit: { type: "string" },
      "require-source": { type: "boolean" }, "no-semantic": { type: "boolean" }, lexical: { type: "boolean" },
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
    output = values.lexical ? engine.search(query) : await engine.searchHybrid(query, { semantic: !values["no-semantic"] });
  } else throw new Error("用法：knowledge-search search|get|source");
  console.log(JSON.stringify(output ?? null, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
