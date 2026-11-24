import Link from "next/link";
import { notFound } from "next/navigation";
import { componentRelationships, getComponent, getComponentLicenseReview } from "@ui-lab/component-registry";
import { Badge } from "@ui-lab/ui/badge";
import { PageHeading } from "@/components/workspace/page-content";
import { aceternityTerms } from "../../component-preview/public-reference";
import { explorerComponent, originalShowcaseEntry, publicReferenceEntries } from "../catalog";
import { parseComponentId, queryString, readQuery } from "../model";
import { Preview } from "../preview";

export default async function ExplorerDetail({ params, searchParams }: {
  params: Promise<{ componentId: string[] }>;
  searchParams: Promise<{ return?: string | string[] }>;
}) {
  const id = parseComponentId((await params).componentId);
  const publicReference = id ? publicReferenceEntries().find((record) => record.id === id) : undefined;
  const original = id ? originalShowcaseEntry(id) : undefined;
  const entry = id && (explorerComponent(id) ?? publicReference ?? original);
  if (!entry) notFound();
  const related = componentRelationships(entry.id);
  const rights = getComponentLicenseReview(entry.id);
  const source = entry.sourceAccess === "allowed" ? getComponent(entry.id)?.sourceFiles : undefined;
  const origin = (await searchParams).return;
  const previous = new URLSearchParams(typeof origin === "string" ? origin.slice(0, 3000) : "");
  const filters = queryString(readQuery(previous));
  const query = [previous.get("scope") === "index" ? "scope=index" : "", filters].filter(Boolean).join("&");
  return <>
    <Link href={`/components${query ? `?${query}` : ""}`} className="mb-4 inline-block text-sm underline">返回组件探索器</Link>
    <PageHeading title={entry.name} description={entry.description} />
    <section className="grid max-w-2xl gap-4 rounded-xl border border-border bg-card p-5" aria-label="组件索引">
      <p className="break-all text-sm"><code>{entry.id}</code></p>
      <div className="flex flex-wrap gap-2">
        <Badge variant="secondary">{entry.category === "decoration" ? "装饰原语" : entry.category}</Badge>
        <Badge variant="outline">{entry.framework}</Badge>
        <Badge variant="outline">{entry.license} · {entry.licenseStatus}</Badge>
        <Badge variant="outline">{entry.sourceAccess === "allowed" ? "源码可读取" : original ? "站内实现" : "源码仅元数据"}</Badge>
      </div>
      {entry.restriction && <p className="text-sm text-muted-foreground">{entry.restriction}</p>}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Preview entry={entry} />
        {publicReference ? <a className="underline" href={aceternityTerms}>上游授权说明</a>
          : original ? null : <Link className="underline" href={`/libraries/${entry.libraryId}`}>{entry.library}</Link>}
        <a className="underline" href={entry.docs}>{original ? "体验 A/B 对照" : "官方文档"}</a>
        {!!related?.relatedComponents.length && <Link className="underline" href={`/components?type=${encodeURIComponent(related.componentType)}`}>查看同类实现</Link>}
      </div>
      {rights && <details className="text-sm">
        <summary className="cursor-pointer">授权与源码证据</summary>
        <div className="mt-2 space-y-2 text-muted-foreground">
          <p>授权类别 {rights.licenseClass} · 当前{rights.publicRepositoryAllowed ? "允许" : "禁止"}接入公开源码预览</p>
          {rights.copyrightNotice && <p>{rights.copyrightNotice}</p>}
          {rights.restrictions.map((text) => <p key={text}>{text}</p>)}
          {rights.licenseUrl && <a href={rights.licenseUrl} className="underline">固定许可证</a>}
          {source && <ul className="space-y-1">{source.map(({ path, url }) => <li key={path}><a className="break-all underline" href={url}>{path}</a></li>)}</ul>}
        </div>
      </details>}
    </section>
  </>;
}
