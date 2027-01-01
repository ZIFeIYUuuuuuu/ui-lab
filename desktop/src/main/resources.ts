import fs from "node:fs";
import path from "node:path";
import { lab, sha, safeRelative, inside } from "./paths";
import type { Method } from "../shared/contracts";

export function localFile(name: string) {
  const file = path.resolve(lab, name);
  if (
    !safeRelative(name) ||
    !inside(lab, file) ||
    fs.realpathSync(file) !== file ||
    !fs.statSync(file).isFile()
  )
    throw Error("设计资料路径不可信");
  return fs.readFileSync(file);
}
export const index: { revision: string; hashes: Record<string, string> } =
  JSON.parse(localFile("catalog/decision/resources.json").toString());
export function checked(name: string) {
  const bytes = localFile(name);
  if (!Object.hasOwn(index.hashes, name) || sha(bytes) !== index.hashes[name])
    throw Error("资料版本需复核 · " + name);
  return bytes.toString();
}
export function available(name: string) {
  try {
    checked(name);
    return true;
  } catch {
    return false;
  }
}
export type Recipe = {
  id: string;
  name: string;
  componentType: string;
  goal: string;
  trigger: string;
  principleId: string;
  patternId: string;
  implementation: { componentId: string };
  visualChange: string;
  machine: { initial: string; transitions: [string, string, string][] };
  keyboard: string;
  reducedMotion: string;
  interruptibility: string;
  acceptance: string[];
  unsuitable: string;
  applicability: string;
  limitations: string[];
  tradeOffs: string;
  accessibility: string;
  enter: string;
  exit: string;
};
export type Policy = {
  id: string;
  title: string;
  en: string;
  summary: string;
  entry: string;
  manifest: string;
  manifestHash: string;
  files: Record<string, string>;
  related: string | null;
  flags: string[];
  dependencies: string[];
  source: {
    license: string;
    upstreamUrl?: string;
    upstreamName?: string;
    type: string;
  };
  rules: string[];
  terms: string[];
  sameURL: boolean;
  match: boolean;
};
export type Remote = {
  id: string;
  name: string;
  category: string;
  description: string;
  documentationUrl: string;
  license: string;
  licenseStatus: string;
  sourceCommit: string;
  upstreamVersion: string;
  sourceAccess: string;
  sourceAccessReason: string | null;
  props: { name: string }[];
  variants: { name: string }[];
  deps: { name: string; version?: string; license?: string; status: string }[];
  evidence: string[];
  lastScannedAt: string;
  sourceFiles: { sha256: string; url: string }[];
};
export const recipes: Recipe[] = JSON.parse(
  checked("catalog/decision/recipes.json"),
);
export const policies: Record<string, Policy> = JSON.parse(
  checked("catalog/decision/components.json"),
);
export const registry: Record<string, Remote> = JSON.parse(
  checked("catalog/decision/registry.json"),
);
// Newly registered examples can guide a draw by behavior. Reading their code
// in the gallery never grants the AI or MCP access to the implementation.
const registered: { items: { id: string; manifest: string }[] } = JSON.parse(
  checked("components/registry.json"),
);
for (const { id, manifest } of registered.items) {
  if (Object.hasOwn(policies, id)) continue;
  if (manifest !== "components/" + id + "/component.json")
    throw Error("组件路径不匹配");
  const bytes = localFile(manifest);
  const item = JSON.parse(bytes.toString());
  if (item.id !== id) throw Error("组件清单不匹配");
  policies[id] = {
    id,
    manifest,
    manifestHash: sha(bytes),
    files: {},
    entry: item.files.entry,
    source: item.source,
    title: item.zhName,
    en: item.name,
    summary: item.summary,
    rules: item.knowledgeRefs?.rules ?? [],
    terms: item.knowledgeRefs?.motionTerms ?? [],
    dependencies: (item.runtime?.dependencies ?? []).filter((name: string) =>
      /^(?:@[\w.-]+\/)?[\w.-]+$/.test(name),
    ),
    related: null,
    match: false,
    sameURL: false,
    flags: ["未核准用于模型源码参考"],
  };
}
export function permission(id: string) {
  const p = policies[id];
  if (!p || !Object.hasOwn(policies, id)) throw Error("组件不存在");
  const remote = p.related ? registry[p.related] : undefined;
  const flags = p.flags.slice();
  if (
    remote &&
    (remote.sourceAccess !== "allowed" ||
      !p.match ||
      !p.sameURL ||
      remote.deps.some((d) => d.status !== "OPEN_SOURCE")) &&
    !flags.length
  )
    flags.push("上游版本或许可待复核");
  try {
    if (sha(localFile(p.manifest)) !== p.manifestHash)
      flags.push("清单发生变化");
    if (!flags.length) {
      for (const [file, digest] of Object.entries(p.files)) {
        if (
          !safeRelative(file) ||
          sha(localFile(path.join(path.dirname(p.manifest), file))) !== digest
        ) {
          flags.push("组件源码发生变化");
          break;
        }
      }
    }
  } catch {
    flags.push("本地文件缺失或路径异常");
  }
  return {
    access: flags.length ? "metadata-only" : "local-reference",
    reason:
      flags.join(" · ") || "已核对本地文件摘要，仅限参考，独立实现，不新增依赖",
    related: p.related,
    upstreamRevision: remote?.sourceCommit,
    localHash: p.files[p.entry],
    dependencies: p.dependencies,
    dependencyEvidence: remote?.deps,
    registryAccess: remote?.sourceAccess,
  };
}
export const recipeMethods: Method[] = recipes.map((r) => ({
  id: r.id,
  title: r.name,
  rule: r.principleId,
  summary: r.goal,
  explain: r.trigger + " · " + r.visualChange,
  scene: r.applicability,
  pitfall: r.unsuitable,
  types: [r.componentType],
}));
export const mainDoc = "docs/DESIGN_CONSTITUTION.md";
export const domainNames = Object.keys(index.hashes)
  .filter((n) => /^docs\/design-constitution\/\d/.test(n))
  .sort();
export const skillLabels: Record<string, string> = {
  "interaction-design": "交互设计",
  "art-direction": "视觉方向",
  "design-review": "设计审查",
  "visual-critic": "视觉评审",
  "design-loop": "迭代规划",
};
export const focus: Record<string, number[]> = {
  "interaction-design": [2, 3, 5, 7, 12],
  "art-direction": [1, 4, 6, 7, 8, 11],
  "design-review": [9, 10, 11, 12],
  "visual-critic": [1, 2, 3, 4, 5, 6, 9, 10, 11, 12],
  "design-loop": [2, 3, 9, 10, 12],
};
export const skillName = (id: string) =>
  ".agents/skills/ui-lab-" + id + "/SKILL.md";
export function skillFiles(id: string): string[] {
  if (!Object.hasOwn(focus, id)) throw Error("Skill 未登记");
  const files = Object.keys(index.hashes);
  const local = files.filter((f) =>
    f.startsWith(path.dirname(skillName(id)) + "/"),
  );
  const needs = [
    mainDoc,
    "docs/design-constitution/README.md",
    "docs/DESIGN_DECISION_RECORD.md",
    "docs/DESIGN_KNOWLEDGE_MAP.md",
    "docs/INTERACTION_RECIPE_ENGINE.md",
    "docs/REFACTORING_UI_BOOK.md",
    ...focus[id]!.map((n) => domainNames[n - 1]!),
  ];
  if (["visual-critic", "design-loop", "art-direction"].includes(id))
    needs.push("docs/VISUAL_QUALITY_LOOP.md");
  if (id === "design-loop")
    for (const linked of [
      "art-direction",
      "interaction-design",
      "visual-critic",
    ])
      needs.push(...skillFiles(linked));
  return [...new Set([skillName(id), ...local, ...needs])];
}
export function instruction(id: string, extended = false) {
  const files = skillFiles(id);
  const loaded = files.map((file) => ({
    file,
    text: checked(file),
    hash: index.hashes[file],
  }));
  const constitution = checked(mainDoc).split("## 4. ")[1]!.split("## 5. ")[0];
  const domains = focus[id]!.map((n) => {
    const doc = checked(domainNames[n - 1]!);
    return (
      doc
        .split("\n")
        .filter((l) => l.startsWith("- ") || /^\d+\. /.test(l))
        .slice(0, 3)
        .join("\n") || doc.slice(0, 240)
    );
  });
  const body = checked(skillName(id));
  return {
    revision: index.revision,
    skill: id,
    version: sha(JSON.stringify(loaded.map((x) => x.hash))),
    dependencies: loaded.map((x) => ({ file: x.file, hash: x.hash })),
    constitution,
    domains,
    guide: extended
      ? body
      : body
          .split("\n")
          .filter((l) => /^(\d+\.|-) /.test(l) && !l.includes(".md"))
          .join("\n")
          .slice(0, 1050),
    templates: extended
      ? loaded
          .filter(
            (x) =>
              x.file.includes("/references/") &&
              x.file.startsWith(path.dirname(skillName(id)) + "/"),
          )
          .map((x) => x.text)
      : undefined,
  };
}
