import type { Method } from "../shared/contracts";
import fs from "node:fs";
import path from "node:path";
import { lab, sha, inside, safeRelative } from "./paths";
import { checkPublic, program, visit, nameOf, isNode } from "./structure";

import {
  permission,
  policies,
  recipes,
  recipeMethods,
  checked,
} from "./resources";
interface Entry {
  id: string;
  manifest: string;
}
interface Metadata {
  id: string;
  zhName: string;
  summary: string;
  source: { type: string; license: string; upstreamUrl?: string };
  files: { entry: string; styles?: string; files?: string[] };
  knowledgeRefs?: { rules?: string[] };
}
interface Rule {
  summary: string;
  componentTypes: string[];
  id: string;
  rulePath: string;
  name: string;
  reviewStatus: string;
}
const index: Entry[] = JSON.parse(checked("components/registry.json")).items;
const knowledge: Rule[] = JSON.parse(checked("catalog/knowledge-index.json"));
function read(root: string, relative: string) {
  const file = path.resolve(root, relative);
  if (
    !safeRelative(relative) ||
    !inside(root, file) ||
    fs.realpathSync(file) !== file ||
    !fs.statSync(file).isFile()
  )
    throw Error("参考来源超出允许目录");
  return fs.readFileSync(file, "utf8");
}
function imports(code: string, filename: string) {
  if (!/\.[cm]?[jt]sx?$/i.test(filename)) return [];
  const relative = new Set<string>();
  try {
    visit(program(code), (node) => {
      if (
        node.type !== "ImportDeclaration" &&
        node.type !== "ExportNamedDeclaration" &&
        node.type !== "ExportAllDeclaration"
      )
        return;
      if (!isNode(node.source)) return;
      const name = nameOf(node.source);
      if (name.startsWith("."))
        relative.add(path.join(path.dirname(filename), name));
    });
  } catch {
    /* The declared files in the component manifest are still available. */
  }
  return [...relative];
}
export function librarySource(id: string) {
  const row = index.find((item) => item.id === id);
  if (!row || !row.manifest.startsWith("components/"))
    throw Error("参考 ID 不在本机组件库");
  const policy = permission(id);
  const registered = policies[id]!;
  if (policy.access === "metadata-only")
    return {
      id,
      name: registered.title,
      summary: registered.summary,
      license: registered.source.license,
      source: registered.source.upstreamUrl,
      declaredRules: registered.rules,
      policy,
      sources: [],
    };
  const manifest: Metadata = JSON.parse(read(lab, row.manifest));
  if (manifest.id !== id || !manifest.source.license || !manifest.files.entry)
    throw Error("组件缺少可核对的许可或入口");
  const root = path.resolve(lab, path.dirname(row.manifest));
  const queue = [
    manifest.files.entry,
    manifest.files.styles,
    ...(manifest.files.files ?? []),
  ].filter((name): name is string => !!name);
  const seen = new Set<string>();
  const sources: {
    file: string;
    sha256: string;
    code: string;
    truncated: boolean;
    omittedLines: number;
  }[] = [];
  let budget = 24000;
  while (queue.length && budget > 0 && sources.length < 10) {
    const requested = queue.shift()!;
    if (!safeRelative(requested)) continue;
    const name = ["", ".tsx", ".jsx", ".js", ".ts", "/index.tsx", "/index.jsx"]
      .map((ext) => requested + ext)
      .find(
        (file) =>
          /\.(?:[cm]?[jt]sx?|css|html?)$/i.test(file) &&
          fs
            .statSync(path.join(root, file), { throwIfNoEntry: false })
            ?.isFile(),
      );
    if (
      !name ||
      seen.has(name) ||
      (name !== manifest.files.entry && /^demo\./i.test(name))
    )
      continue;
    if (!Object.hasOwn(registered.files, name)) continue;
    seen.add(name);
    const original = read(root, name);
    if (sha(original) !== registered.files[name])
      throw Error("参考版本发生变化，请复核");
    const lines = original.split("\n");
    const visible = lines.filter((line) => {
      try {
        checkPublic(line);
        return true;
      } catch {
        return false;
      }
    });
    const full = checkPublic(visible.join("\n"));
    if (!full.trim()) continue;
    const omittedLines = lines.length - visible.length;
    queue.unshift(...imports(full, name));
    const take = Math.min(
      full.length,
      budget,
      sources.length === 0 ? 13500 : 11500,
    );
    const code =
      full.length > take
        ? full.slice(0, Math.floor(take * 0.7)) +
          "\n…\n" +
          full.slice(-Math.ceil(take * 0.3))
        : full;
    sources.push({
      file: name,
      sha256: sha(original),
      code,
      omittedLines,
      truncated: full.length > take,
    });
    budget -= take;
  }
  if (!sources.length || sources[0]?.file !== manifest.files.entry)
    throw Error("无法读取参考组件真正入口");
  return {
    id,
    policy,
    name: manifest.zhName,
    summary: manifest.summary,
    license: manifest.source.license,
    source: manifest.source.upstreamUrl,
    declaredRules: manifest.knowledgeRefs?.rules ?? [],
    sources,
  };
}
type Term = {
  title: string;
  case: string;
  explain: string;
  scene: string;
  pitfall: string;
  demo: string;
  compare: string;
};
const terms: Term[] = JSON.parse(checked("workbench/terms/index.json"));
export const methods: Method[] = [
  ...terms.map((term) => {
    const rule = knowledge.find((k) => k.id === term.case)!;
    return {
      id: "term/" + term.title,
      title: term.title,
      rule: rule.id,
      summary: rule.summary,
      explain: term.explain,
      scene: term.scene,
      pitfall: term.pitfall,
      demo: term.demo,
      compare: term.compare,
      types: rule.componentTypes,
    };
  }),
  ...recipeMethods,
  ...knowledge.map((k) => ({
    id: k.id,
    title: k.name,
    rule: k.id,
    summary: k.summary,
    explain: k.summary,
    scene: "",
    pitfall: "",
    types: k.componentTypes,
    demo: k.rulePath.replace(/rule\.md$/, "examples/recommended/index.html"),
    compare: k.rulePath.replace(/rule\.md$/, "examples/comparison/index.html"),
  })),
];
export function materials(ids: string[], selected: string[] = []) {
  const chosen = selected.map((id) => {
    const item = methods.find((m) => m.id === id);
    if (!item) throw Error("设计方法已失效");
    return item;
  });
  const references = ids.map(librarySource);
  const keys = [
    ...new Set([
      ...chosen.map((m) => m.rule),
      ...recipes.filter((r) => selected.includes(r.id)).map((r) => r.patternId),
      ...references.flatMap((ref) => ref.declaredRules).slice(0, 3),
      "principle/functional-motion",
      "principle/frequent-actions",
      "principle/book-contrast",
      "principle/map-wxad-making-fluid-interfaces-3",
    ]),
  ];
  const rules = keys.flatMap((id) => {
    const entry = knowledge.find((item) => item.id === id);
    if (!entry || !entry.rulePath.startsWith("knowledge/")) return [];
    const full = checkPublic(read(lab, entry.rulePath));
    return [
      {
        id,
        name: entry.name,
        status: entry.reviewStatus,
        path: entry.rulePath,
        sha256: sha(full),
        text: full.slice(0, 550),
      },
    ];
  });
  if (!rules.length) throw Error("缺少真实知识条目");
  const digest = sha(
    JSON.stringify({ references, rules, ...(chosen.length ? { chosen } : {}) }),
  );
  const provenance = {
    methods: chosen.map((m) => m.id),
    digest,
    references: references.map(({ sources, ...info }) => ({
      ...info,
      sources: sources.map(({ file, sha256, truncated, omittedLines }) => ({
        file,
        sha256,
        truncated,
        omittedLines,
      })),
    })),
    rules: rules.map(({ id, path, sha256, status }) => ({
      id,
      path,
      sha256,
      status,
    })),
  };
  return { references, rules, provenance, chosen };
}
export type Materials = ReturnType<typeof materials>;
