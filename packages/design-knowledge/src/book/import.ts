import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { bookId, editionHash } from "./identity.ts";
import { chapters } from "./chapters.ts";
import { patterns, qualityRules, recipes } from "./derived.ts";
import { visuals } from "./visuals.ts";
import { bookLocator } from "./provenance.ts";
import { bookRegistryExamples } from "./registry.ts";
import { hash } from "../ingestion/model.ts";
import { buildRelations, validateReferences } from "../relations/index.ts";
import type { BookReference, BookSource } from "./schema.ts";
import type { Knowledge, KnowledgeSnapshot } from "../schemas/index.ts";
import type { KnowledgeEntry } from "../extraction/rules.ts";

const totalPages = 235;
const original = "ORIGINAL_PRACTICE";
const derived = "PRINCIPLE_DERIVED";
const split = (list: string | undefined) => list ? list.split(",") : [];
const clean = (text: string) => text.replace(/^.*(?:DeepL\.com|订阅DeepL).*$/gmu, "").replace(/\s/gu, "").normalize("NFKC");
const sha256 = (value: Buffer) => createHash("sha256").update(value).digest("hex");

export function indexBookPages(pages: string[], now: string): BookSource {
  if (pages.length !== totalPages) throw new Error(`PDF 物理页数不匹配：${pages.length}`);
  const page = (number: number) => pages[number - 1];
  const toc = pages.slice(1, 5).join("\n");
  // The final chapter has no subsection entry in the printed table of contents.
  const expectedPages = chapters.flatMap((chapter, index) => [
    chapter.printed[0], ...(index === chapters.length - 1 ? [] : chapter.sections.map((section) => section[1])),
  ]);
  const tocPages = toc.split("\n").flatMap((line) => {
    const number = line.match(/[ .]{2,}(\d{1,3})\s*$/u);
    return number ? [Number(number[1])] : [];
  });
  if (JSON.stringify(expectedPages) !== JSON.stringify(tocPages)) throw new Error("目录中的节页码与已核验的目录映射不一致");
  const chapterIndex = chapters.map((chapter, index) => {
    const [printedStart, printedEnd] = chapter.printed;
    const [pdfStart, pdfEnd] = chapter.physical;
    const id = `ch${index + 1}`;
    if (!toc.split("\n").some((line) => line.trimStart().startsWith(chapter.tocTitle ?? chapter.title)
      && line.trimEnd().endsWith(` ${printedStart}`))
      || !clean(page(pdfStart)).includes(clean(chapter.title))) throw new Error(`目录或章首页不匹配：${chapter.title}`);
    const sections = chapter.sections.map(([, printedPage, pdfPage, sectionTitle]) => {
      if (!clean(page(pdfPage)).includes(clean(sectionTitle)) || clean(page(pdfPage)).length < 45) {
        throw new Error(`节正文不匹配：${sectionTitle}，PDF ${pdfPage}`);
      }
      return { chapterId: id, sectionTitle, pdfPage, printedPage };
    });
    return { id, title: chapter.title, printedStart, printedEnd, pdfStart, pdfEnd, sections };
  });
  const sections = new Map(chapters.flatMap((chapter, index) => chapter.sections.map(([id], section) => [
    id, chapterIndex[index].sections[section],
  ])));
  const evidence: BookSource["evidence"] = [...sections].map(([id, section]) => ({
    id, ...section, pageTextHash: hash(clean(page(section.pdfPage))),
  }));
  for (const [id, sectionId, printedPage, pdfPage, region, before, after, purpose] of visuals) {
    const section = sections.get(sectionId);
    const printedHeader = page(pdfPage).split("\n").find((line) => line.trim() && !line.includes("DeepL"));
    const startsOnPage = section?.pdfPage === pdfPage && section?.printedPage === printedPage;
    if (!section || (!startsOnPage && !new RegExp(`\\s{2,}${printedPage}\\s*$`, "u").test(printedHeader ?? ""))) {
      throw new Error(`图示印刷页不匹配：${id}，PDF ${pdfPage}，印刷 ${printedPage}`);
    }
    evidence.push({ id: `visual/${id}`, ...section, pdfPage, printedPage,
      pageTextHash: hash(clean(page(pdfPage))), visual: { region, before, after, purpose } });
  }
  return { sourceId: bookId, sourceType: "BOOK", title: "Refactoring UI", authors: ["Adam Wathan", "Steve Schoger"],
    edition: null, language: "zh-CN", totalPages, localAssetReference: "RefactoringUI.pdf",
    chapterIndex, scannedAt: now, contentHash: editionHash, reviewStatus: "PENDING_REVIEW", evidence };
}

export async function readRefactoringBook(file: string, now: string, binary = process.env.UI_LAB_PDFTOTEXT ?? "pdftotext") {
  const pdf = await readFile(file);
  if (sha256(pdf) !== editionHash) throw new Error("PDF 与已核验的 235 页中文版本不一致，不能复用此版页码。");
  const run = spawnSync(binary, ["-layout", "-", "-"], {
    input: pdf, encoding: "utf8", timeout: 40_000, maxBuffer: 2 * 1024 * 1024,
  });
  if (run.error) throw new Error(`无法调用 pdftotext：${run.error.message}`);
  if (run.status !== 0 || !run.stdout) throw new Error("pdftotext 未能解析这份 PDF");
  const pages = run.stdout.split("\f");
  if (pages.at(-1)?.trim() === "") pages.pop();
  return indexBookPages(pages, now);
}

export function integrateBook(snapshot: KnowledgeSnapshot, scanned: BookSource): KnowledgeSnapshot {
  const oldBook = snapshot.books?.find(({ sourceId }) => sourceId === bookId);
  const comparison = { ...scanned, scannedAt: oldBook?.scannedAt ?? scanned.scannedAt };
  const book = oldBook && hash(oldBook) === hash(comparison) ? oldBook : scanned;
  const books = [...(snapshot.books ?? []).filter(({ sourceId }) => sourceId !== bookId), book];
  const previous = new Map(snapshot.knowledge.map((item) => [item.id, item]));
  const entries = new Map<string, Knowledge>();
  const evidenceById = new Map(book.evidence.map((item) => [item.id, item]));
  const visualsBySection = new Map<string, string[]>();
  for (const [id, section] of visuals) visualsBySection.set(section, [...(visualsBySection.get(section) ?? []), `visual/${id}`]);
  const references = (sourceIds: string[], level: Knowledge["evidenceLevel"]) =>
    [...new Set(sourceIds.flatMap((key) => [key, ...(visualsBySection.get(key) ?? [])]))].map((key): BookReference => {
      const evidence = evidenceById.get(key);
      if (!evidence) throw new Error(`书籍证据不存在：${key}`);
      return { sourceType: "BOOK", sourceId: bookId, author: book.authors.join(" & "),
        chapterId: evidence.chapterId, printedPage: evidence.printedPage, pdfPage: evidence.pdfPage, sectionTitle: evidence.sectionTitle,
        locator: bookLocator(bookId, evidence.pdfPage), evidenceReference: key, contentHash: book.contentHash,
        extractedAt: scanned.scannedAt, evidenceLevel: level };
    });

  const put = (entry: KnowledgeEntry, sourceIds: string[], dependencyHashes: string[] = []) => {
    const sourceReferences = references(sourceIds, entry.evidenceLevel);
    const contentHash = hash([entry, dependencyHashes, sourceReferences.map(({ extractedAt: _, ...ref }) => [
      ref, evidenceById.get(ref.evidenceReference),
    ])]);
    const old = previous.get(entry.id);
    if (entries.has(entry.id)) throw new Error(`书籍知识重复：${entry.id}`);
    entries.set(entry.id, old?.contentHash === contentHash ? old : { ...entry, sourceReferences, contentHash,
      version: (old?.version ?? 0) + 1, review: { status: "pending", reviewedAt: null, note: null } });
  };

  for (const chapter of chapters) {
    for (const [id, , , , name, description, rationale, suitable, unsuitable, types, sourceTypes] of chapter.sections) {
      const componentTypes = split(types);
      put({ id: `principle/book-${id}`, name, kind: "principle", evidenceLevel: original,
        componentTypes, sourceComponentTypes: split(sourceTypes), description, rationale,
        applicableScenarios: [suitable], unsuitableScenarios: [unsuitable], relatedComponents: componentTypes,
        fieldEvidenceLevels: { applicableScenarios: derived, unsuitableScenarios: derived, relatedComponents: derived },
      }, [id]);
    }
  }
  for (const [id, name, types, sources, description, constraint] of patterns) {
    put({ id: `pattern/book-${id}`, name, kind: "pattern", patternDomain: "visual", evidenceLevel: derived,
      componentTypes: split(types), description, visualCharacteristics: [description], interactionCharacteristics: [],
      applicableScenarios: [`核对 ${split(types).join("、")} 的视觉分组及表面关系。`], constraints: [constraint] }, split(sources));
  }
  for (const [id, name, types, sources, mode, check, limitation] of qualityRules) {
    put({ id: `quality-rule/book-${id}`, name, kind: "quality-rule", evidenceLevel: derived,
      componentTypes: split(types), mode, check, limitations: [limitation] }, split(sources));
  }
  for (const [id, name, targetComponent, targetScenario, p, v, q, problemBeingSolved, designReasoning, expectedOutcome,
    tradeoff, unsuitable, prerequisite, implementation, accessibility] of recipes) {
    const key = `recipe/book-${id}`;
    const componentTypes = [...new Set([targetComponent, ...bookRegistryExamples.filter(({ from }) => from === key)
      .map(({ category }) => category)])];
    const principles = split(p).map((name) => `principle/book-${name}`);
    const visualPatterns = split(v).map((name) => `pattern/book-${name}`);
    const rules = split(q).map((name) => `quality-rule/book-${name}`);
    const dependencies = [...principles, ...visualPatterns, ...rules].map((dep) => {
      const entry = entries.get(dep);
      if (!entry) throw new Error(`配方依赖不存在：${dep}`);
      return entry;
    });
    const supportingSections = dependencies.flatMap((entry) => entry.sourceReferences.flatMap((ref) =>
      ref.sourceType === "BOOK" && !ref.evidenceReference.startsWith("visual/") ? [ref.evidenceReference] : []));
    put({ id: key, name, kind: "recipe", evidenceLevel: derived, componentTypes, targetComponent, targetScenario,
      principles, patterns: visualPatterns, interactions: [], techniques: [], qualityRules: rules, confidence: "medium",
      constraints: [tradeoff], accessibilityRules: [accessibility], implementationHints: [implementation],
      analysis: { evidenceLevel: derived, designRationale: { problemBeingSolved, designReasoning, expectedOutcome },
        tradeOffs: { advantages: [expectedOutcome], disadvantages: [tradeoff], implementationCost: "复用现有组件原语并检查真实状态和宽度。",
          structuralConstraints: [prerequisite], performanceRisks: targetComponent === "dialog" || targetComponent === "drawer"
            ? ["在目标设备确认遮罩和大范围模糊的渲染开销。"] : [], accessibilityRisks: [accessibility] },
        applicability: { suitableScenarios: [targetScenario], unsuitableScenarios: [unsuitable], prerequisites: [prerequisite],
          componentTypes, projectConstraints: [`完成配方中的 ${rules.length} 项质量复核。`] } },
    }, supportingSections, dependencies.map(({ contentHash }) => contentHash));
  }

  const existing = snapshot.knowledge.filter((item) => !item.sourceReferences.some((ref) => ref.sourceType === "BOOK" && ref.sourceId === bookId));
  const knowledge = [...existing, ...entries.values()];
  validateReferences(snapshot.articles, knowledge, books);
  return { ...snapshot, books, knowledge, relations: buildRelations(knowledge) };
}
