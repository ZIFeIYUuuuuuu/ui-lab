"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { DesignAnalysisResult } from "@ui-lab/contracts";
import { Button } from "@ui-lab/ui/button";
import { Input } from "@ui-lab/ui/input";
import { useAgent } from "@/components/agent/provider";

const attribution = {
  ORIGINAL_PRACTICE: "作者原始实践",
  PRINCIPLE_DERIVED: "基于来源推导",
  AI_EXPLORATION: "AI 探索",
};

function evidenceLocation(location: unknown) {
  if (typeof location !== "object" || !location) return null;
  const entry = location as Record<string, unknown>;
  const candidate = entry.reference && typeof entry.reference === "object" ? entry.reference as Record<string, unknown> : entry;
  const locator = [candidate.locator, candidate.sourceUrl, candidate.articleUrl, candidate.url]
    .find((value): value is string => typeof value === "string" && value.startsWith("https://"));
  const pages = typeof candidate.pdfPage === "number" && typeof candidate.printedPage === "number"
    ? `印刷页 ${candidate.printedPage} · PDF 第 ${candidate.pdfPage} 页` : null;
  const labels = [candidate.author, candidate.chapter ?? candidate.chapterId, candidate.section ?? candidate.sectionTitle, pages]
    .filter((value): value is string => typeof value === "string");
  const label = labels.join(" · ") || "官方来源";
  return locator ? <a className="underline" href={locator} target="_blank" rel="noreferrer">{label}</a> : labels.length ? label : null;
}

export function ComponentDesignAnalysis({ projectId, componentId }: { projectId: string; componentId: string }) {
  const { analyzeDesign } = useAgent();
  const [goal, setGoal] = useState("");
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<DesignAnalysisResult>();
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError(undefined);
    setResult(undefined);
    try {
      const output = await analyzeDesign({ projectId, componentId, goal }, controller.signal);
      if (!controller.signal.aborted) setResult(output);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "设计分析失败。");
    } finally {
      if (pending.current === controller && !controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <section className="grid gap-3 border-t border-border pt-4 text-sm">
      <h3 className="font-semibold">Codex 设计分析</h3>
      <p className="text-muted-foreground">Codex 会收到你填写的目标、组件名称、相对位置和 JSX 结构摘要。</p>
      <form className="flex flex-wrap items-end gap-2" onSubmit={submit}>
        <label className="grid min-w-0 flex-1 gap-1.5">
          设计目标
          <Input value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="例如：改善视觉层级，保留原有功能" maxLength={1200} required />
        </label>
        <Button type="submit" disabled={busy || !goal.trim()}>{busy ? "正在分析…" : "分析组件"}</Button>
      </form>
      {busy && <p role="status">正在检索实现与设计知识。</p>}
      {error && <p role="alert">{error}</p>}
      {result && (
        <div className="grid gap-3">
          <p>{result.assessment}</p>
          {result.options.map((option, index) => (
            <article className="grid gap-2 rounded-md border p-3" key={index}>
              <h4 className="font-semibold">{option.title} <span className="text-xs text-muted-foreground">{attribution[option.attribution]}</span></h4>
              <p>{option.recommendation}</p>
              <dl className="grid gap-1.5">
                {[[ "设计理由", option.rationale ], [ "适用条件", option.applicability ],
                  [ "技术取舍", option.tradeOffs ], [ "验收", option.validation ]].map(([label, value]) =>
                  <div key={label}><dt className="font-medium">{label}</dt><dd className="text-muted-foreground">{value}</dd></div>)}
              </dl>
              {option.citations.map((citation) => {
                const evidence = result.evidence.find(({ id }) => id === citation.id);
                return evidence && <details key={citation.id}>
                  <summary>{evidence.title} · {attribution[citation.attribution]}{evidence.reviewStatus === "PENDING_REVIEW" && " · 待人工复核"}</summary>
                  <ul className="list-disc pl-4">{evidence.locations.map((location, index) => {
                    const rendered = evidenceLocation(location);
                    return rendered && <li key={index}>{rendered}</li>;
                  })}</ul>
                </details>;
              })}
            </article>
          ))}
          {[["不推荐的方案", result.rejected], ["待验证", result.unknowns]].map(([title, entries]) =>
            Array.isArray(entries) && entries.length > 0 && <section key={String(title)}>
              <h4 className="font-semibold">{title}</h4>
              <ul className="list-disc pl-4">{entries.map((entry, index) => <li key={index}>{entry}</li>)}</ul>
            </section>)}
        </div>
      )}
    </section>
  );
}
