import Link from "next/link";
import { notFound } from "next/navigation";
import { loadKnowledgeAtRuntime } from "../../design-knowledge/load";
import { originalPreviewDefinition } from "../../component-preview/definitions";
import { PageHeading } from "@/components/workspace/page-content";
import { ExperimentPreview } from "../experiment-preview";
import { experiments, findExperiment, type ExperimentId } from "../catalog";

export function generateStaticParams() {
  return Object.keys(experiments).map((experimentId) => ({ experimentId }));
}

export default async function ExperimentPage({ params }: { params: Promise<{ experimentId: string }> }) {
  const { experimentId } = await params;
  const experiment = findExperiment(experimentId);
  if (!experiment) notFound();
  const preview = originalPreviewDefinition(`ui-lab/${experimentId}`);
  const knowledge = await loadKnowledgeAtRuntime();
  const sources = experiment.knowledgeIds.map((id) => ({ id, name: knowledge.get(id)?.name ?? id }));

  return <>
    <Link href="/experiments" className="mb-4 inline-block text-sm underline">返回设计实验</Link>
    <PageHeading title={experiment.name} description={experiment.objective} />
    <p className="mb-4 text-sm text-muted-foreground">{experiment.input}</p>
    <div className="grid gap-4 md:grid-cols-2">
      {(["A", "B"] as const).map((variant) => <section key={variant} aria-label={`方案 ${variant}`}
        className="grid min-w-0 grid-rows-[1fr_auto] overflow-hidden rounded-xl border border-border bg-card">
        <div className="grid min-h-[17rem] min-w-0 place-items-center bg-muted/50 p-4">
          <ExperimentPreview id={experimentId as ExperimentId} variant={variant} />
        </div>
        <div className="border-t border-border p-4">
          <h2 className="font-semibold">方案 {variant}</h2>
          <p className="mt-1 text-sm">{variant === "A" ? experiment.a : experiment.b}</p>
        </div>
      </section>)}
    </div>
    <section aria-labelledby="comparison-evidence" className="mt-6 max-w-3xl rounded-xl border border-border bg-card p-4">
      <h2 id="comparison-evidence" className="font-semibold">设计与验证</h2>
      <p className="my-3 text-sm">{experiment.rationale}</p>
      <dl className="grid gap-2 text-sm leading-relaxed">
        <dt className="font-medium">关键状态</dt><dd>{experiment.states.join(" · ")}</dd>
        <dt className="font-medium">参数</dt><dd>{experiment.parameters}</dd>
        <dt className="font-medium">适用条件与取舍</dt><dd>{experiment.tradeOffs}</dd>
        <dt className="font-medium">已知限制</dt><dd>{experiment.limitations}</dd>
        <dt className="font-medium">Chromium 验收</dt>
        <dd>{preview?.verifiedBehaviors.length
          ? <ul className="list-disc pl-5">{preview.verifiedBehaviors.map((item) => <li key={item}>{item}</li>)}</ul>
          : "待行为验收"}</dd>
        <dt className="font-medium">设计依据</dt>
        <dd><ul className="space-y-1">
          {sources.map(({ id, name }) => <li key={id}>
            <Link href={`/design-knowledge?q=${encodeURIComponent(id)}`} className="break-words underline">{name}</Link>
          </li>)}
        </ul></dd>
      </dl>
    </section>
  </>;
}
