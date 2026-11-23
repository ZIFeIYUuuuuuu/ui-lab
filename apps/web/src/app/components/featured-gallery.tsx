import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { InlinePreview } from "../component-preview/inline-preview";
import { sourceLabels } from "../component-preview/definitions";
import { motionLabels, motionPolicy } from "../component-preview/motion-policy";
import { showcaseCategories, type ShowcaseCategory } from "./curation-types";
import { componentPath, type Entry } from "./model";

const categories = Object.entries(showcaseCategories) as [ShowcaseCategory, string][];

export function FeaturedGallery({ entries, active }: { entries: Entry[]; active: string | null }) {
  const groups = categories.map(([category, label]) => ({
    category, label, entries: entries.filter(({ curation }) => curation.category === category)
      .sort((a, b) => a.name.localeCompare(b.name)),
  }));
  const current = groups.find(({ category }) => category === active);
  // Show a running effect first, then give each populated category one lead slot.
  const leads = ["background", "typography", "cards"] as const;
  const leadGroups = [
    ...leads.flatMap((category) => groups.filter((group) => group.category === category)),
    ...groups.filter(({ category }) => !leads.some((lead) => lead === category)),
  ];
  const cards = active
    ? current?.entries ?? []
    : [...leadGroups.flatMap((group) => group.entries.slice(0, 1)), ...groups.flatMap((group) => group.entries.slice(1))];
  const filters = [{ category: "", label: "全部精选", entries }, ...groups];

  return <div data-component-gallery className="min-w-0">
    <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-6">
      <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">高级交互展厅</h1>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <Link href="/components?scope=index" prefetch={false} className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline">
          查看全部组件索引 <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
        <Link href="/libraries" className="text-muted-foreground underline-offset-4 hover:underline">浏览组件库</Link>
      </div>
    </header>
    <nav aria-label="主要分类导航"
      className="mb-4 flex min-w-0 gap-1.5 overflow-x-auto border-y border-border px-0.5 py-2 [scrollbar-width:thin] lg:flex-wrap">
      {filters.map(({ category, label, entries: group }) => {
        const selected = (active ?? "") === category;
        return <Link key={category} href={category ? `/components?group=${category}` : "/components"} prefetch={false}
          aria-current={selected ? "page" : undefined}
          className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring ${selected ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
          {label} <span className="tabular-nums opacity-85">{group.length}</span>
        </Link>;
      })}
    </nav>
    <section aria-label="动效精选">
      <h2 className={current ? "mb-3 text-sm font-semibold" : "sr-only"}>{current?.label ?? "全部精选"}</h2>
      {cards.length === 0 ? <p className="rounded-xl border border-border p-6 text-muted-foreground">此分类目前没有通过验收的站内预览。</p>
        : <ul className="grid grid-cols-1 gap-4 min-[780px]:grid-cols-2 min-[1320px]:grid-cols-3 min-[1780px]:grid-cols-4">
          {cards.map(({ id, name, library, preview, license, curation, category }) => <li key={id} data-component-id={id}
            className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
            <InlinePreview name={name} definition={preview} featured />
            <div className="grid gap-1.5 border-t border-border px-3.5 py-2.5 md:px-4">
              <h3 className="text-base font-semibold"><Link href={componentPath(id) + (active ? `?return=${encodeURIComponent(`group=${active}`)}` : "")}
                prefetch={false} className="group flex min-h-8 items-center justify-between gap-3 rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">
                {name}<ArrowUpRight size={17} aria-hidden="true" className="shrink-0 text-muted-foreground group-hover:text-foreground" />
              </Link></h3>
              <p className="text-sm leading-snug text-card-foreground">{curation.curationReason}</p>
              <p className="text-xs leading-normal text-muted-foreground">
                {library} · {motionLabels[motionPolicy(id)]}{category === "decoration" && " · 装饰原语"} · Level {preview.qualityLevel}
              </p>
              <p className="text-xs leading-normal text-muted-foreground">{sourceLabels[preview.sourceKind]} · {license}</p>
            </div>
          </li>)}
        </ul>}
    </section>
  </div>;
}
