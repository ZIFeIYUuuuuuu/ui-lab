import Link from "next/link";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type * as DesignKnowledge from "@ui-lab/design-knowledge";
import type { Knowledge, SourceReference } from "@ui-lab/design-knowledge";
import { mapClaim, mapTopic, mapTopics, type MapTopic } from "@ui-lab/design-knowledge/map";
import { PageHeading } from "@/components/workspace/page-content";

export const metadata = { title: "设计知识库" };

const sources = { wxad: "设计垂点", emil: "Emil Kowalski", "refactoring-ui-book": "Refactoring UI" };
const pageSize = 16;

function SourceEvidence({ reference }: { reference: SourceReference }) {
  if (reference.sourceType === "BOOK") {
    return <li className="break-words">
      Refactoring UI · {reference.sectionTitle} · 印刷第 {reference.printedPage} 页 · PDF 第 {reference.pdfPage} 页
    </li>;
  }
  return <li className="break-words">
    <a className="underline underline-offset-4" href={reference.locator.startsWith("https://") ? reference.locator : reference.articleUrl}>
      {reference.author} · {reference.section}
    </a>
  </li>;
}

function KnowledgeCard({ record }: { record: Knowledge }) {
  const guidance = record.mapGuidance;
  const analysis = record.analysis;
  const inferred = record.evidenceLevel !== "ORIGINAL_PRACTICE";
  const context = record.kind === "principle" || record.kind === "pattern" ? record.applicableScenarios : [];
  const exceptions = record.kind === "principle" ? record.unsuitableScenarios : [];
  const limitations = record.kind === "technique" || record.kind === "quality-rule" ? record.limitations : [];
  return <article className="grid content-start gap-3 rounded-xl border border-border bg-card p-4 md:p-5">
    <div>
      <p className="mb-1 text-xs font-medium text-muted-foreground">{mapTopics[mapTopic(record)]} · {inferred ? "UI Lab 推导" : "原文观点"}</p>
      <h2 className="text-lg font-semibold">{record.name}</h2>
    </div>
    <p className="leading-relaxed">{mapClaim(record)}</p>
    <details className="min-w-0 border-t border-border pt-3 text-sm">
      <summary className="cursor-pointer rounded-sm font-medium focus-visible:outline-2">应用与来源证据</summary>
      <div className="mt-3 space-y-3 leading-relaxed">
        {guidance ? <><p className="font-medium">UI Lab 推导</p><dl className="grid gap-2">
          <dt className="font-medium">适用条件</dt><dd>{guidance.applicability}</dd>
          <dt className="font-medium">实现方式</dt><dd>{guidance.implementation}</dd>
          <dt className="font-medium">取舍</dt><dd>{guidance.tradeOff}</dd>
          <dt className="font-medium">反例</dt><dd>{guidance.counterexample}</dd>
        </dl></> : <>
          {analysis && <p>{analysis.designRationale.designReasoning}</p>}
          {(analysis?.applicability.suitableScenarios ?? context).map((item) => <p key={item}>{item}</p>)}
          {(analysis?.tradeOffs.disadvantages ?? limitations).map((item) => <p key={item}>{item}</p>)}
          {(analysis?.applicability.unsuitableScenarios ?? exceptions).map((item) => <p key={item}>{item}</p>)}
          {record.kind === "recipe" && record.implementationHints.map((item) => <p key={item}>{item}</p>)}
        </>}
        <div>
          <p className="font-medium">来源证据</p>
          <ul className="mt-1 space-y-1 text-muted-foreground">
            {record.sourceReferences.map((reference) =>
              <SourceEvidence key={reference.sourceType === "BOOK" ? reference.evidenceReference : `${reference.articleId}/${reference.sectionId}`} reference={reference} />)}
          </ul>
        </div>
      </div>
    </details>
  </article>;
}

export default async function DesignKnowledgePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 160) : "";
  const source = typeof params.source === "string" && Object.hasOwn(sources, params.source) ? params.source : "";
  const topic = typeof params.topic === "string" && Object.hasOwn(mapTopics, params.topic) ? params.topic as MapTopic : undefined;
  const nested = join(process.cwd(), "apps/web/package.json");
  const manifest = existsSync(nested) ? nested : join(process.cwd(), "package.json");
  // Keep the snapshot path relative to the real workspace package at runtime.
  const { loadDesignKnowledge } = process.getBuiltinModule("module")!.createRequire(manifest)("@ui-lab/design-knowledge") as typeof DesignKnowledge;
  const api = await loadDesignKnowledge();
  const results = api.search({ query, sourceId: source || undefined, topic }).filter((record) =>
    record.sourceReferences.some((reference) => Object.hasOwn(sources, reference.sourceId)) && api.checkEvidence(record));
  const maxPage = Math.max(1, Math.ceil(results.length / pageSize));
  const requestedPage = typeof params.page === "string" && /^\d+$/u.test(params.page) ? Number(params.page) : 1;
  const page = Math.min(maxPage, Math.max(1, requestedPage));
  function pageLink(next: number) {
    const values = new URLSearchParams({ page: String(next) });
    if (query) values.set("q", query);
    if (source) values.set("source", source);
    if (topic) values.set("topic", topic);
    return `/design-knowledge?${values}`;
  }

  return <>
    <PageHeading title="设计知识库" description="从设计垂点、Emil Kowalski 和 Refactoring UI 检索交互规律与视觉设计证据。" />
    <form role="search" aria-label="检索设计知识" className="mb-6 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
      <label className="grid min-w-0 gap-1 text-sm font-medium">关键词
        <input name="q" type="search" defaultValue={query} placeholder="如共享背景、抽屉、视觉层级"
          className="min-h-10 min-w-0 rounded-md border border-border bg-background px-3 focus-visible:outline-2 focus-visible:outline-ring" />
      </label>
      <label className="grid min-w-0 gap-1 text-sm font-medium">主题
        <select name="topic" defaultValue={topic ?? ""} className="min-h-10 rounded-md border border-border bg-background px-2">
          <option value="">全部主题</option>
          {Object.entries(mapTopics).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
        </select>
      </label>
      <label className="grid min-w-0 gap-1 text-sm font-medium">来源
        <select name="source" defaultValue={source} className="min-h-10 rounded-md border border-border bg-background px-2">
          <option value="">全部来源</option>
          {Object.entries(sources).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
        </select>
      </label>
      <button type="submit" className="min-h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">搜索</button>
    </form>
    <section aria-label="设计知识结果">
      <p className="mb-3 text-sm text-muted-foreground">共 {results.length} 条知识</p>
      {results.length ? <div className="grid gap-3 lg:grid-cols-2">
        {results.slice((page - 1) * pageSize, page * pageSize).map((record) => <KnowledgeCard key={record.id} record={record} />)}
      </div> : <p className="rounded-xl border border-border p-4">没有匹配的知识。<Link href="/design-knowledge" className="ml-2 underline">清除筛选</Link></p>}
    </section>
    {maxPage > 1 && <nav aria-label="知识分页" className="mt-5 flex items-center gap-4 text-sm">
      {page > 1 && <Link href={pageLink(page - 1)} className="underline">上一页</Link>}
      <span>第 {page} / {maxPage} 页</span>
      {page < maxPage && <Link href={pageLink(page + 1)} className="underline">下一页</Link>}
    </nav>}
  </>;
}
