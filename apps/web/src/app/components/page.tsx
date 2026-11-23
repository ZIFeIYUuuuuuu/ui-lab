import Link from "next/link";
import { PageHeading } from "@/components/workspace/page-content";
import { Explorer } from "./explorer";
import { exploreFacets, gallerySummary, searchExplorer } from "./catalog";
import { readQuery } from "./model";

export const metadata = { title: "组件探索器", description: "按自然语言、能力、视觉和技术栈发现与比较真实组件。" };

export default async function ComponentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) if (typeof value === "string") params.set(key, value);
  const initial = readQuery(params);
  const initialResult = initial.q ? undefined : await searchExplorer(initial).catch(() => undefined);
  return <>
    <Link href="/libraries" className="mb-2 inline-block text-sm text-muted-foreground underline-offset-4 hover:underline">浏览组件库</Link>
    <PageHeading title="组件探索器" description="按视觉、交互和技术特征找组件，比较实现与授权。" />
    <Explorer initial={initial} initialResult={initialResult} options={exploreFacets()} gallery={gallerySummary()} />
  </>;
}
