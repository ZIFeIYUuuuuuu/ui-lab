import type { Article, ArticleReference, EvidenceLevel, Knowledge } from "../schemas/index.ts";
import { hash, type ArticleDraft } from "../ingestion/model.ts";
import { rules, recipes, type KnowledgeEntry } from "./rules.ts";
import type { MapTopic } from "../map.ts";
import mapNotes from "./map-notes.json" with { type: "json" };

const unread = { status: "pending", reviewedAt: null, note: null } as const;

export function referencesOf(entry: KnowledgeEntry | Knowledge) {
  if (entry.kind === "recipe") {
    return [
      ...entry.principles.map((id) => ({ id, kind: "principle" as const })),
      ...entry.patterns.map((id) => ({ id, kind: "pattern" as const })),
      ...entry.interactions.map((id) => ({ id, kind: "interaction" as const })),
      ...entry.techniques.map((id) => ({ id, kind: "technique" as const })),
      ...(entry.qualityRules ?? []).map((id) => ({ id, kind: "quality-rule" as const })),
    ];
  }
  return entry.kind === "interaction" ? entry.implementationTechniques.map((id) => ({ id, kind: "technique" as const })) : [];
}

export function compileKnowledge(articles: Article[], drafts: ArticleDraft[], previous: Knowledge[], now: string) {
  const indexed = new Map(articles.map((article) => [article.id, article]));
  const raw = new Map(drafts.map(({ id, sections }) => [id, new Map(sections.map((section) => [section.id, section]))]));
  const old = new Map(previous.map((item) => [item.id, item]));
  const entries = new Map<string, Knowledge>();
  const skipped: string[] = [];

  function evidence(article: Article, sectionId: string, evidenceLevel: EvidenceLevel): ArticleReference | undefined {
    const section = article.sections.find(({ id }) => id === sectionId);
    if (!article.author || !section) return;
    return {
      sourceId: article.sourceId, articleId: article.id, articleUrl: article.url, author: article.author,
      section: section.heading, sectionId, locator: section.locator, verification: section.verification,
      sectionHash: section.contentHash, extractedAt: now, evidenceLevel,
    };
  }

  function put(entry: KnowledgeEntry, verified: ArticleReference[], inputHash: string) {
    const existing = old.get(entry.id);
    const sourceReferences = [...new Map(verified.map((reference) => [JSON.stringify([reference.articleId, reference.sectionId]), reference])).values()];
    const contentHash = hash([entry, inputHash, sourceReferences.map(({ extractedAt, ...reference }) => reference)]);
    if (existing?.contentHash === contentHash) {
      entries.set(entry.id, existing);
      return;
    }
    entries.set(entry.id, { ...entry, sourceReferences, contentHash, version: (existing?.version ?? 0) + 1, review: unread });
  }

  for (const { evidence: checks, entry } of rules) {
    const candidates: ArticleReference[] = [];
    const inputHash = hash(checks.map(({ contains, ...check }) => [check, contains.map((pattern) => pattern.toString())]));
    const existing = old.get(entry.id);
    const sameRule = existing && existing.contentHash === hash([
      entry, inputHash, existing.sourceReferences.map(({ extractedAt, ...reference }) => reference),
    ]);
    for (const check of checks) {
      const article = indexed.get(check.articleId);
      const section = article && evidence(article, check.sectionId, entry.evidenceLevel);
      const detail = raw.get(check.articleId)?.get(check.sectionId);
      if (!section || (check.verification && section.verification !== check.verification && section.verification !== "article")) break;
      const unchanged = sameRule && existing?.sourceReferences.some((reference) =>
        reference.articleId === section.articleId && reference.sectionId === section.sectionId && reference.sectionHash === section.sectionHash);
      if (!unchanged && (!detail || !check.contains.every((pattern) => pattern.test(`${detail.heading} ${detail.text}`)))) break;
      candidates.push(section);
    }
    if (candidates.length === checks.length) put(entry, candidates, inputHash);
    else skipped.push(entry.id);
  }

  // Editorial notes are tied to the exact reviewed section. Changed text requires a new review.
  for (const note of mapNotes) {
    const article = indexed.get(note.articleId);
    const reference = article && evidence(article, note.sectionId, "ORIGINAL_PRACTICE");
    const kind = note.topic === "interaction-patterns" ? "pattern"
      : note.topic === "micro-interactions" ? "interaction" : note.topic === "animation-engineering" ? "technique" : "principle";
    const id = `${kind}/map-${note.id}`;
    if (!reference || reference.verification !== "article" || reference.sectionHash !== note.sectionHash) {
      if (article) skipped.push(id);
      continue;
    }
    const section = article.sections.find(({ id }) => id === note.sectionId)!;
    const base = {
      id, name: note.name, componentTypes: section.componentTypes, evidenceLevel: "ORIGINAL_PRACTICE" as const,
      mapGuidance: { topic: note.topic as MapTopic, applicability: note.applicability, implementation: note.implementation,
        tradeOff: note.tradeOff, counterexample: note.counterexample },
    };
    const guidance = "PRINCIPLE_DERIVED" as const;
    const entry: KnowledgeEntry = kind === "pattern" ? {
      ...base, kind, description: note.claim, visualCharacteristics: [], interactionCharacteristics: [note.claim],
      applicableScenarios: [note.applicability], constraints: [note.tradeOff],
      fieldEvidenceLevels: { applicableScenarios: guidance, constraints: guidance, mapGuidance: guidance },
    } : kind === "interaction" ? {
      ...base, kind, trigger: note.applicability, behavior: note.claim, animation: null, timing: null, easing: null,
      implementationTechniques: [], accessibility: [], performanceConstraints: [],
      fieldEvidenceLevels: { trigger: guidance, mapGuidance: guidance },
    } : kind === "technique" ? {
      ...base, kind, description: note.claim, technology: "交互工程", codeReference: null, dependencies: null,
      limitations: [note.tradeOff], fieldEvidenceLevels: { limitations: guidance, mapGuidance: guidance },
    } : {
      ...base, kind, description: note.claim, rationale: note.implementation, applicableScenarios: [note.applicability],
      unsuitableScenarios: [note.counterexample], relatedComponents: [],
      fieldEvidenceLevels: { rationale: guidance, applicableScenarios: guidance, unsuitableScenarios: guidance, mapGuidance: guidance },
    };
    put(entry, [reference], note.sectionHash);
  }

  for (const entry of [...entries.values()]) {
    if (referencesOf(entry).some(({ id, kind }) => entries.get(id)?.kind !== kind)) {
      entries.delete(entry.id);
      skipped.push(entry.id);
    }
  }
  for (const recipe of recipes) {
    const dependencies = referencesOf(recipe);
    const sources = dependencies.flatMap(({ id, kind }) => {
      const entry = entries.get(id);
      return entry?.kind === kind ? [entry] : [];
    });
    if (sources.length !== dependencies.length) {
      skipped.push(recipe.id);
      continue;
    }
    const refs = sources.flatMap((item) => item.sourceReferences.flatMap((reference) => reference.sourceType === "BOOK"
      ? [] : [{ ...reference, evidenceLevel: recipe.evidenceLevel, extractedAt: now }]));
    if (new Set(refs.map(({ articleId }) => articleId)).size < 2) {
      skipped.push(recipe.id);
      continue;
    }
    put(recipe, refs, hash(sources.map(({ contentHash }) => contentHash)));
  }

  return { knowledge: [...entries.values()], skipped };
}
