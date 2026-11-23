import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Badge } from "@ui-lab/ui/badge";
import { PageHeading } from "@/components/workspace/page-content";
import { libraryCatalog, libraryDetails, licenseLabels, percent, scanDate } from "../catalog";

import { Rescan } from "../rescan";

type Props = { params: Promise<{ libraryId: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return libraryCatalog().map(({ library }) => ({ libraryId: library.id }));
}

export async function generateMetadata({ params }: Props) {
  const entry = libraryDetails((await params).libraryId);
  return entry ? { title: entry.library.name, description: entry.library.description } : {};
}

export default async function LibraryPage({ params }: Props) {
  const entry = libraryDetails((await params).libraryId);
  if (!entry) notFound();
  const { library, components, coverage } = entry;
  const facts = [
    ["框架", library.framework],
    ["样式", library.styling.join(" · ") || "未记录"],
    ["上游版本", library.version ?? "未单独记录"],
    ["最近采集（UTC）", scanDate(library.lastScannedAt) ?? "未记录"],
    ["官方核验 / 发现", `${coverage.official ?? "未核定"} / ${coverage.discovered ?? "未核定"}`],
    ["站内预览", coverage.ready],
    ["Level 2 / 3", `${coverage.level2} / ${coverage.level3}`],
    ["官方覆盖", percent(coverage.officialRatio)],
    ["预览覆盖", percent(coverage.previewRatio)],
    ["质量覆盖", percent(coverage.qualityRatio)],
    ["源码可读取", `${components.filter(({ sourceAccess }) => sourceAccess === "allowed").length} / ${components.length}`],
  ];

  return (
    <>
      <Link href="/libraries" className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} aria-hidden="true" /> 返回组件库
      </Link>
      <PageHeading title={library.name} description={library.description} />
      <div className="mb-8 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,24rem)]">
        <section className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5" aria-labelledby="library-facts">
          <h2 className="mb-3 font-semibold" id="library-facts">采集记录</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            {facts.map(([label, item]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd>{item}</dd></div>)}
          </dl>
          <p className="mt-4 text-xs text-muted-foreground">
            固定上游提交 <a className="break-all font-mono underline" href={`${library.repository}/commit/${library.sourceCommit}`}>{library.sourceCommit}</a>
          </p>
          {coverage.audit && <p className="mt-2 text-xs text-muted-foreground">{coverage.audit.scope} · 普查日期 {scanDate(coverage.audit.checkedAt)}</p>}
          <Rescan source={library.id} />
        </section>
        <section className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5" aria-labelledby="library-license">
          <h2 className="font-semibold" id="library-license">许可证与来源</h2>
          <Badge variant="outline">{library.license.id} · {licenseLabels[library.license.status]}</Badge>
          <p className="text-sm text-muted-foreground">库级许可请查阅下列证据。源码访问按组件和依赖的审计结果分别判定。</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {[["官方网站", library.website], ["官方文档", library.documentation], ["GitHub", library.repository]].map(([label, url]) =>
              <li key={label}><a href={url} className="inline-flex items-center gap-1 underline underline-offset-4">{label} <ArrowUpRight size={14} aria-hidden="true" /></a></li>)}
          </ul>
          <ul className="space-y-1 text-xs">
            {library.license.evidence.map(({ url, kind, checkedAt, note }) => (
              <li key={`${kind}:${url}`}>
                <a href={url} className="underline underline-offset-4">{kind === "license-file" ? "许可证文件" : "许可依据"}</a>
                {" · "}{scanDate(checkedAt) ?? "核验日期未记录"}{note && <span className="block text-muted-foreground">{note}</span>}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mb-6 rounded-xl border border-border bg-card p-4" aria-labelledby="library-coverage">
        <h2 id="library-coverage" className="font-semibold">公开组件清单</h2>
        <div className="mt-2 flex flex-wrap gap-4 text-sm">
          <a href="#library-components" className="underline">浏览登记清单</a>
          <Link href={`/components?scope=index&library=${library.id}&quality=0`} className="underline">待预览组件（{components.length - coverage.ready}）</Link>
        </div>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer">已核验待登记（{coverage.missing.length}）</summary>
          {coverage.missing.length > 0 ? <ul className="mt-2 space-y-2">{coverage.missing.map((item) => (
            <li key={item.slug}><a className="underline" href={item.documentationUrl}>{item.name}</a></li>
          ))}</ul> : <p className="mt-1 text-muted-foreground">固定版本已核验组件均已登记。</p>}
        </details>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer">排除或待核对的目录入口</summary>
          <ul className="mt-2 space-y-2">{coverage.audit?.items.filter(({ status }) => status !== "verified").map((item) =>
            <li key={item.slug}><a className="underline" href={item.documentationUrl}>{item.name}</a> · {item.reason}</li>)}</ul>
        </details>
      </section>

      <section aria-labelledby="library-components">
        <h2 className="mb-3 text-lg font-semibold" id="library-components">已索引组件（{components.length}）</h2>
        {components.length ? <ul className="divide-y divide-border rounded-xl border border-border">
          {components.map((component) => (
            <li className="grid gap-2 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start" key={component.id}>
              <div className="min-w-0">
                <h3 className="font-medium"><a className="inline-flex items-center gap-1 underline-offset-4 hover:underline" href={component.documentationUrl}>{component.name} <ArrowUpRight size={14} aria-hidden="true" /></a></h3>
                <p className="mt-1 text-sm text-muted-foreground">{component.description}</p>
                <Link href={`/components/${component.id}`} prefetch={false} className="mt-1 inline-block text-xs underline">站内详情</Link>
                {component.sourceAccess === "metadata-only" && component.sourceAccessReason &&
                  <p className="mt-1 text-xs text-muted-foreground">{component.sourceAccessReason}</p>}
              </div>
              <div className="flex flex-wrap gap-1.5 sm:justify-end">
                <Badge variant="secondary">{component.category}</Badge>
                <Badge variant="outline">{component.licenseId} · {licenseLabels[component.licenseStatus]}</Badge>
                <Badge variant="outline">{component.sourceAccess === "allowed" ? "可读取源码" : "仅元数据"}</Badge>
                <Badge variant="outline">Level {component.qualityLevel}</Badge>
                {component.rights?.licenseUrl && <a href={component.rights.licenseUrl} className="text-xs underline">许可 {component.rights.licenseClass}</a>}
              </div>
            </li>
          ))}
        </ul> : <p className="text-sm text-muted-foreground">此快照暂无组件。</p>}
      </section>
    </>
  );
}
