import { listLibraries, listComponents } from "@ui-lab/component-registry";
import { loadDesignKnowledge, type Knowledge } from "@ui-lab/design-knowledge";
import type { OriginalRecord, SearchRecord } from "./schema.ts";

const unique = (values: string[]) => [...new Set(values)];

function notes(item: Knowledge) {
  const analysis = item.analysis;
  const rationale = analysis?.designRationale;
  const applicability = analysis?.applicability;
  const details = (() => {
    switch (item.kind) {
      case "principle": return [item.description, item.rationale, ...item.applicableScenarios];
      case "pattern": return [item.description, ...item.visualCharacteristics, ...item.interactionCharacteristics];
      case "interaction": return [item.trigger, item.behavior, item.animation ?? ""];
      case "technique": return [item.technology, item.description];
      case "recipe": return [item.targetScenario, ...item.implementationHints];
      case "quality-rule": return [item.check];
    }
  })();
  return [...details, ...(rationale ? Object.values(rationale) : []), ...(applicability?.suitableScenarios ?? []), ...Object.values(item.mapGuidance ?? {})].join(" ");
}

function entry(original: OriginalRecord): SearchRecord {
  const empty = {
    componentTypes: [], capabilities: [], frameworks: [], styling: [], sourceIds: [], provenance: [],
    evidenceLevel: null, reviewStatus: null, license: null, sourceAccess: null,
  };
  if (original.kind === "component" || original.kind === "library") {
    const item = original.value;
    const sourceId = "libraryId" in item ? item.libraryId : item.id;
    return {
      ...empty, kind: original.kind, id: item.id, name: item.name, summary: item.description,
      sourceIds: [sourceId], frameworks: [item.framework], styling: item.styling,
      license: { id: item.license.id, status: item.license.status },
      ...("category" in item ? {
        componentTypes: [item.category], sourceAccess: item.sourceAccess,
        capabilities: unique([...item.capabilities, ...item.visualTags, ...item.interactionTags]),
      } : {}),
      provenance: [{ type: "registry", sourceId, commit: item.sourceCommit,
        url: "documentationUrl" in item ? item.documentationUrl : item.documentation }],
    };
  }
  if (original.kind === "article") {
    const item = original.value;
    return {
      ...empty, kind: original.kind, id: item.id, name: item.title, sourceIds: [item.sourceId],
      summary: item.sections.map(({ heading }) => heading).join(" "),
      componentTypes: unique(item.sections.flatMap(({ componentTypes }) => componentTypes)),
      provenance: [{ type: "article", sourceId: item.sourceId, articleId: item.id, url: item.url, author: item.author, access: item.access }],
    };
  }
  if (original.kind === "book") {
    const item = original.value;
    return {
      ...empty, kind: original.kind, id: item.sourceId, name: item.title, sourceIds: [item.sourceId],
      summary: item.chapterIndex.map(({ title }) => title).join(" "),
      provenance: [{ type: "book", sourceId: item.sourceId, authors: item.authors, contentHash: item.contentHash }],
    };
  }
  const item = original.value;
  return {
    ...empty, kind: original.kind, id: item.id, name: item.name, summary: notes(item),
    componentTypes: item.componentTypes, evidenceLevel: item.evidenceLevel, reviewStatus: item.verificationStatus,
    sourceIds: unique(item.sourceReferences.map(({ sourceId }) => sourceId)),
    provenance: item.sourceReferences.map((reference) => ({ type: "knowledge", reference })),
  };
}

export async function loadCatalog() {
  const knowledge = await loadDesignKnowledge();
  const available = knowledge.search();
  const usable = new Map(available.filter(knowledge.checkEvidence).map((item) => [item.id, item]));
  const valid = new Map<string, boolean>();
  function validKnowledge(id: string): boolean {
    if (valid.has(id)) return valid.get(id)!;
    if (!usable.has(id)) return false;
    valid.set(id, false); // A cycle cannot satisfy the provenance check.
    const passed = knowledge.relations(id).filter((edge) => edge.kind === "references" && edge.from === id)
      .every(({ to }) => validKnowledge(to));
    valid.set(id, passed);
    return passed;
  }
  const originals: OriginalRecord[] = [
    ...listComponents().map((value) => ({ kind: "component" as const, value })),
    ...listLibraries().map((value) => ({ kind: "library" as const, value })),
    ...knowledge.articles().map((value) => ({ kind: "article" as const, value })),
    ...knowledge.books().map((value) => ({ kind: "book" as const, value })),
    ...available.filter(({ id }) => validKnowledge(id)).map((value) => ({ kind: value.kind, value })),
  ];
  const byId = new Map(originals.map((item) => ["id" in item.value ? item.value.id : item.value.sourceId, item]));
  if (byId.size !== originals.length) throw new Error("统一知识目录出现重复 ID");
  return { records: originals.map(entry), get: (id: string) => byId.get(id), relations: knowledge.relations };
}
