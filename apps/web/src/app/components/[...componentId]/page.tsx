import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@ui-lab/ui/badge";
import { PageHeading } from "@/components/workspace/page-content";
import { explorerComponent } from "../catalog";
import { parseComponentId, queryString, readQuery } from "../model";
import { Preview } from "../preview";

export default async function ExplorerDetail({ params, searchParams }: {
  params: Promise<{ componentId: string[] }>;
  searchParams: Promise<{ return?: string | string[] }>;
}) {
  const id = parseComponentId((await params).componentId);
  const entry = id && explorerComponent(id);
  if (!entry) notFound();
  const origin = (await searchParams).return;
  const query = queryString(readQuery(new URLSearchParams(typeof origin === "string" ? origin.slice(0, 3000) : "")));
  return <>
    <Link href={`/components${query ? `?${query}` : ""}`} className="mb-4 inline-block text-sm underline">返回组件探索器</Link>
    <PageHeading title={entry.name} description={entry.description} />
    <section className="grid max-w-2xl gap-4 rounded-xl border border-border bg-card p-5" aria-label="组件索引">
      <p className="break-all text-sm"><code>{entry.id}</code></p>
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary">{entry.category === "decoration" ? "装饰原语" : entry.category}</Badge>
        <Badge variant="outline">{entry.framework}</Badge>
        <Badge variant="outline">{entry.license} · {entry.licenseStatus}</Badge>
        <Badge variant="outline">{entry.sourceAccess === "allowed" ? "源码可读取" : "源码仅元数据"}</Badge>
      </div>
      {entry.restriction && <p className="text-sm text-muted-foreground">{entry.restriction}</p>}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Preview entry={entry} />
        <Link className="underline" href={`/libraries/${entry.libraryId}`}>{entry.library}</Link>
        <a className="underline" href={entry.docs}>官方文档</a>
      </div>
    </section>
  </>;
}
