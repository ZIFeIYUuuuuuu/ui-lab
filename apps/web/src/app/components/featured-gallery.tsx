import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@ui-lab/ui/badge";
import { InlinePreview } from "../component-preview/inline-preview";
import { sourceLabels } from "../component-preview/definitions";
import { motionLabels, motionPolicy } from "../component-preview/motion-policy";
import { showcaseCategories } from "./curation-types";
import { componentPath, type Entry, type GallerySummary } from "./model";

export function FeaturedGallery({ entries, active, summary }: { entries: Entry[]; active: string | null; summary: GallerySummary }) {
  const visible = entries.filter(({ curation }) => !active || curation.category === active);
  const order = Object.keys(showcaseCategories);
  // Start with one example from each available category, then show related examples.
  const byCategory = order.map((category) => visible.filter(({ curation }) => curation.category === category)
    .sort((a, b) => b.curation.curationScore - a.curation.curationScore));
  const cards = [...byCategory.flatMap((group) => group.slice(0, 1)), ...byCategory.flatMap((group) => group.slice(1))];

  return <div data-component-gallery>
    <header className="mb-6 grid gap-5 border-b border-border pb-6 lg:grid-cols-[1fr_auto] lg:items-end">
      <div>
        <p className="mb-2 text-sm font-medium text-muted-foreground">Interactive UI &amp; Motion Library</p>
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">高级交互展厅</h1>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Link href="/components?scope=index" prefetch={false} className="inline-flex items-center gap-1 font-medium hover:underline">
          查看全部组件索引 <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
        <Link href="/libraries" className="text-muted-foreground hover:underline">浏览组件库</Link>
      </div>
    </header>
    <dl aria-label="展厅统计" className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-5">
      {([
        ["精选组件", summary.featured], ["站内预览", summary.available], ["精选动效", summary.motion],
        ["精选高级交互", summary.interactions], ["来源仓库", summary.sources],
      ] as const).map(([label, count]) => <div key={label} className="grid gap-1 bg-card px-4 py-3 lg:px-5">
        <dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-xl font-semibold tabular-nums">{count}</dd>
      </div>)}
    </dl>
    <nav aria-label="主要分类导航" className="mb-5 flex flex-wrap gap-2">
      {[["", "全部精选"], ...Object.entries(showcaseCategories)].map(([value, label]) => {
        const selected = (active ?? "") === value;
        const count = value ? entries.filter(({ curation }) => curation.category === value).length : entries.length;
        return <Link key={value} href={value ? `/components?group=${value}` : "/components"} prefetch={false}
          aria-current={selected ? "page" : undefined}
          className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 text-sm focus-visible:outline-ring ${selected ? "border-ring bg-muted font-medium" : "border-border text-muted-foreground hover:bg-muted"}`}>
          {label} <span className="tabular-nums opacity-80">{count}</span>
        </Link>;
      })}
    </nav>
    <section aria-label="动效精选">
      {cards.length === 0 ? <p className="rounded-xl border border-border p-6 text-muted-foreground">此分类目前没有通过验收的站内预览。</p>
        : <ul className="grid grid-cols-1 gap-4 min-[780px]:grid-cols-2 min-[1320px]:grid-cols-3 min-[1780px]:grid-cols-4">
          {cards.map(({ id, name, library, preview, license, curation, category }) => <li key={id} data-component-id={id}
            className="grid content-start overflow-hidden rounded-xl border border-border bg-card">
            <InlinePreview name={name} definition={preview} featured />
            <div className="grid gap-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold"><Link href={componentPath(id) + (active ? `?return=group%3D${active}` : "")} prefetch={false}
                  className="underline-offset-4 hover:underline">{name}</Link></h2>
                <Badge variant="outline">Level {preview.qualityLevel}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{library} · {showcaseCategories[curation.category!]}{category === "decoration" && " · 装饰原语"} · {motionLabels[motionPolicy(id)]}</p>
              <p className="text-sm">{curation.curationReason}</p>
              <p className="text-xs text-muted-foreground">{sourceLabels[preview.sourceKind]} · {license}</p>
            </div>
          </li>)}
        </ul>}
    </section>
  </div>;
}
