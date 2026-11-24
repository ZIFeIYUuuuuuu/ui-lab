// Regenerate the complete inventory from the production app's audit endpoint.
import { readFileSync, writeFileSync } from "node:fs";

const [auditPath] = process.argv.slice(2);
if (!auditPath) throw new Error("Expected the JSON response from /api/component-curation");
const { entries } = JSON.parse(readFileSync(auditPath, "utf8"));
const registry = JSON.parse(readFileSync("knowledge/component-libraries/registry.json", "utf8"));
const registryIds = new Set(entries.filter(({ provenance }) => provenance === "registry").map(({ componentId }) => componentId));
if (registryIds.size !== registry.components.length || !registry.components.every(({ id }) => registryIds.has(id))
  || new Set(entries.map(({ componentId }) => componentId)).size !== entries.length) {
  throw new Error("The audit response must contain every Registry ID and no duplicates");
}

const docPath = "docs/COMPONENT_CURATION_AUDIT.md";
const marker = "<!-- BEGIN GENERATED CURATION INVENTORY -->";
const introduction = readFileSync(docPath, "utf8").split(marker)[0].trimEnd();
const statuses = ["FEATURED_SHOWCASE", "ADVANCED_COMPONENT", "FOUNDATION_REFERENCE", "RESEARCH_CANDIDATE", "EXCLUDED"];
const headers = [
  "componentId", "sourceLibrary", "componentName", "componentType", "visualUniqueness", "interactionInnovation", "motionQuality",
  "practicalValue", "sourceReliability", "previewQuality", "curationStatus", "curationReason", "reviewMethod", "reviewEvidence",
];
const escape = (value) => String(value ?? "—").replaceAll("|", "&#124;").replaceAll("\n", " ");
const tableRow = (values) => `| ${values.map(escape).join(" | ")} |`;
const frequency = new Map();
for (const { curation } of entries) {
  for (const value of curation.reviewEvidence) frequency.set(value, (frequency.get(value) ?? 0) + 1);
}
const sharedLinks = new Map();
function evidenceLinks(evidence) {
  return evidence.map((value, index) => {
    if (value.startsWith("https://")) {
      const label = new URL(value).hostname.replace(/^www\./u, "");
      if ((frequency.get(value) ?? 0) > 1) {
        if (!sharedLinks.has(value)) sharedLinks.set(value, `evidence-${sharedLinks.size + 1}`);
        return `[${label} ${index + 1}][${sharedLinks.get(value)}]`;
      }
      return `[${label} ${index + 1}](<${value}>)`;
    }
    const [path, test] = value.split(" · ");
    return test ? `[${test}](../${path})` : value;
  }).join(" · ");
}

const lines = [marker, "", "## 逐条清单", ""];
for (const status of statuses) {
  const items = entries.filter(({ curation }) => curation.curationStatus === status)
    .sort((a, b) => a.componentId.localeCompare(b.componentId));
  const registered = items.filter(({ provenance }) => provenance === "registry").length;
  const demos = items.filter(({ provenance }) => provenance === "public-demo").length;
  const originals = items.filter(({ provenance }) => provenance === "original").length;
  const counts = [`${registered} 条 Registry 记录`, ...(demos ? [`${demos} 条公开演示参考`] : []), ...(originals ? [`${originals} 条原创作品`] : [])];
  lines.push(`### ${status}`, "", `${counts.join("，")}。`, "",
    tableRow(headers), tableRow(headers.map(() => "---")));
  for (const { componentId, sourceLibrary, componentName, componentType, curation } of items) {
    lines.push(tableRow([
      `\`${componentId}\``, sourceLibrary, componentName, componentType, curation.visualUniqueness, curation.interactionInnovation,
      curation.motionQuality, curation.practicalValue, curation.sourceReliability, curation.previewQuality, curation.curationStatus,
      curation.curationReason, curation.reviewMethod, evidenceLinks(curation.reviewEvidence),
    ]));
  }
  lines.push("");
}
for (const [url, key] of sharedLinks) lines.push(`[${key}]: <${url}>`);
writeFileSync(docPath, `${introduction}\n\n${lines.join("\n")}\n`);
