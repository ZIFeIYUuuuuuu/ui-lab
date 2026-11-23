import Link from "next/link";
import { PageHeading } from "@/components/workspace/page-content";
import { Explorer } from "./explorer";
import { FeaturedGallery } from "./featured-gallery";
import { curatedEntries, exploreFacets, gallerySummary, publicReferenceEntries, searchExplorer } from "./catalog";
import { readQuery } from "./model";

export const metadata = { title: "组件探索器", description: "体验高级交互组件、视觉效果和前端动效。" };

export default async function ComponentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) if (typeof value === "string") params.set(key, value);
  const index = params.get("scope") === "index" || [...params.keys()].some((key) => key !== "group" && key !== "scope");
  if (index) {
    const initial = readQuery(params);
    const initialResult = initial.q ? undefined : await searchExplorer(initial).catch(() => undefined);
    return <>
      <Link href="/components" className="mb-2 inline-block text-sm underline underline-offset-4">返回精选展厅</Link>
      <PageHeading title="全部组件索引" description="检索、比较组件实现与授权。" />
      <a href="/api/component-curation" className="mb-4 inline-block text-sm underline underline-offset-4">查看组件审计数据</a>
      <Explorer key={params.toString()} initial={initial} initialResult={initialResult} options={exploreFacets()} />
    </>;
  }
  const registry = curatedEntries();
  const entries = [...registry, ...publicReferenceEntries()];
  return <FeaturedGallery entries={entries.filter(({ curation }) => curation.curationStatus === "FEATURED_SHOWCASE")}
    active={params.get("group")} summary={gallerySummary(entries, registry.length)} />;
}
