import { parseArgs } from "node:util";
import { loadDesignKnowledge, mapTopics, type KnowledgeFilter, type MapTopic, type ReviewStatus } from "./index.ts";
import { reviewEntry } from "./extraction/review.ts";
import { readSnapshot, writeSnapshot } from "./ingestion/store.ts";

try {
  const [command, ...args] = process.argv.slice(2);
  const data = await loadDesignKnowledge();
  const show = (value: unknown) => console.log(JSON.stringify(value ?? null, null, 2));
  if (command === "search") {
    const { positionals, values } = parseArgs({ args, allowPositionals: true, options: {
      "component-type": { type: "string" }, "registry-id": { type: "string" }, source: { type: "string" }, kind: { type: "string" },
      review: { type: "string" }, topic: { type: "string" },
    } });
    if (values.kind && !["principle", "pattern", "interaction", "technique", "recipe", "quality-rule"].includes(values.kind)) throw new Error("无效的知识类型");
    if (values.topic && !Object.hasOwn(mapTopics, values.topic)) throw new Error("无效的知识地图主题");
    if (values.review && !["pending", "approved", "rejected"].includes(values.review)) throw new Error("无效的复核状态");
    show(data.search({ query: positionals.join(" "), componentType: values["component-type"], registryComponentId: values["registry-id"],
      sourceId: values.source, topic: values.topic as MapTopic | undefined, kind: values.kind as KnowledgeFilter["kind"], review: values.review as KnowledgeFilter["review"] }));
  } else if (command === "book-guidance") {
    const { values } = parseArgs({ args, options: {
      "component-type": { type: "string" }, "registry-id": { type: "string" },
    } });
    show(data.bookGuidance({ componentType: values["component-type"], registryComponentId: values["registry-id"] }));
  } else if (command === "sources") show(data.sources());
  else if (command === "books") show(data.books());
  else if (command === "articles") show(data.articles());
  else if (command === "coverage") show(data.coverage());
  else if (command === "get") show(data.get(args[0]));
  else if (command === "relations") show(data.relations(args[0]));
  else if (command === "review") {
    const [id, hash, status, ...words] = args;
    const previous = await readSnapshot();
    const next = reviewEntry(previous, id, hash, status as ReviewStatus, words.join(" "), new Date().toISOString());
    await writeSnapshot(next, previous);
    show(next.knowledge.find((entry) => entry.id === id));
  } else throw new Error("用法：knowledge sources|books|articles|coverage|search|get|relations|book-guidance|review");
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
