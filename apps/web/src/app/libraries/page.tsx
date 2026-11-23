import Link from "next/link";
import { ArrowUpRight, Layers3, Search } from "lucide-react";
import { Badge } from "@ui-lab/ui/badge";
import { Button } from "@ui-lab/ui/button";
import { Input } from "@ui-lab/ui/input";
import { EmptyState, PageHeading } from "@/components/workspace/page-content";
import { ecosystemCandidates } from "@ui-lab/component-registry/coverage";
import { filterLibraries, libraryCatalog, licenseLabels, percent, type LibraryQuery } from "./catalog";

export const metadata = { title: "组件库", description: "浏览 UI Lab 收录的开源组件库、许可证和源码访问状态。" };

const selectClass = "h-control min-w-0 rounded-md border border-input bg-background px-2.5 text-sm";
const linkClass = "inline-flex items-center gap-1 underline-offset-4 hover:underline";

export default async function LibrariesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const value = (key: keyof LibraryQuery) => {
    const raw = params[key];
    return typeof raw === "string" ? raw.slice(0, 120) : "";
  };
  const catalog = libraryCatalog();
  const statuses = [...new Set(catalog.map(({ library }) => library.license.status))].sort();
  const licenses = [...new Set(catalog.map(({ library }) => library.license.id))].sort();
  const frameworks = [...new Set(catalog.map(({ library }) => library.framework))].sort();
  const categories = [...new Set(catalog.flatMap((entry) => entry.categories))].sort();
  const query = {
    q: value("q"), license: [...licenses, ...statuses].find((license) => license === value("license")) ?? "",
    framework: frameworks.find((framework) => framework === value("framework")) ?? "",
    category: categories.find((category) => category === value("category")) ?? "",
    sort: value("sort") === "count" ? "count" : "name",
  };
  const results = filterLibraries(query, catalog);
  const active = Boolean(query.q || query.license || query.framework || query.category || query.sort === "count");

  return (
    <>
      <Link href="/components" className="mb-2 inline-block text-sm text-muted-foreground underline-offset-4 hover:underline">打开组件探索器</Link>
      <PageHeading title="组件库" description="浏览已收录组件库，核对组件覆盖、技术栈和源码访问状态。" />
      <dl className="mb-6 grid grid-cols-3 gap-4 rounded-xl border border-border bg-card p-4 sm:px-6">
        {[
          ["组件库", catalog.length],
          ["已索引组件", catalog.reduce((total, entry) => total + entry.componentCount, 0)],
          ["可读取源码", catalog.reduce((total, entry) => total + entry.readableCount, 0)],
        ].map(([label, count]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{count}</dd>
          </div>
        ))}
      </dl>

      <form method="get" action="/libraries" className="mb-5 flex flex-wrap items-end gap-3" aria-label="筛选组件库">
        <label className="grid min-w-0 basis-full gap-1.5 text-sm sm:min-w-56 sm:flex-1">
          搜索名称
          <Input name="q" type="search" defaultValue={query.q} maxLength={120} placeholder="组件库或组件名称" />
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm">
          许可证
          <select name="license" className={selectClass} defaultValue={query.license}>
            <option value="">全部许可证</option>
            <optgroup label="许可类型">{licenses.map((license) => <option key={license}>{license}</option>)}</optgroup>
            <optgroup label="许可状态">
              {statuses.map((status) => <option key={status} value={status}>{licenseLabels[status]}</option>)}
            </optgroup>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm">
          框架
          <select name="framework" className={selectClass} defaultValue={query.framework}>
            <option value="">全部框架</option>
            {frameworks.map((framework) => <option key={framework} value={framework}>{framework}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm">
          组件分类
          <select name="category" className={selectClass} defaultValue={query.category}>
            <option value="">全部分类</option>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm">
          排序
          <select name="sort" className={selectClass} defaultValue={query.sort}>
            <option value="name">名称</option>
            <option value="count">组件数量从多到少</option>
          </select>
        </label>
        <Button type="submit"><Search aria-hidden="true" /> 筛选</Button>
        {active && <Button asChild variant="ghost"><Link href="/libraries">清除筛选</Link></Button>}
      </form>

      <p className="mb-3 text-sm text-muted-foreground">共 {results.length} 个匹配的组件库</p>
      {results.length > 0 ? (
        <ul className="grid gap-3 lg:grid-cols-2" aria-label="组件库列表">
          {results.map(({ library, componentCount, readableCount, coverage, categories: types }) => (
            <li key={library.id} className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-lg font-semibold"><Link href={`/libraries/${library.id}`} className={linkClass}>{library.name}</Link></h2>
                <Badge variant="outline">{library.license.id} · {licenseLabels[library.license.status]}</Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{library.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {[library.framework, ...library.styling, ...types].map((label) => <Badge variant="secondary" key={label}>{label}</Badge>)}
              </div>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border pt-3 text-sm sm:grid-cols-3">
                {[
                  ["官方核验", coverage.official ?? "未核定"], ["发现", coverage.discovered ?? "未核定"], ["已索引组件", componentCount],
                  ["可读取源码", readableCount], ["仅元数据", coverage.sourceRestricted], ["特殊授权", coverage.licenceRestricted],
                  ["付费（审计范围）", coverage.paid ?? "未核定"], ["站内预览", coverage.ready], ["Level 2 / 3", `${coverage.level2} / ${coverage.level3}`],
                  ["官方覆盖", percent(coverage.officialRatio)], ["预览覆盖", percent(coverage.previewRatio)], ["质量覆盖", percent(coverage.qualityRatio)],
                ].map(([label, value]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}
              </dl>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <a href={library.website} className={linkClass}>官网 <ArrowUpRight size={14} aria-hidden="true" /></a>
                <a href={library.repository} className={linkClass}>GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
              </div>
            </li>
          ))}
        </ul>
      ) : <EmptyState icon={<Layers3 size={19} aria-hidden="true" />} title="没有匹配的组件库" description="更换搜索词或清除筛选条件。" />}
      <p className="mt-5 text-xs text-muted-foreground">官方覆盖基于固定版本已核验的公开组件；质量覆盖是 Level 2 与 Level 3 占站内预览的比例。</p>
      <details className="mt-6 rounded-xl border border-border bg-card p-4">
        <summary className="cursor-pointer font-medium">候选与商业范围</summary>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {ecosystemCandidates.filter(({ status }) => status !== "metadata-integrated").map(({ id, repository, website, review }) => (
            <li key={id} className="rounded-md border border-border p-3">
              <a className="font-medium underline-offset-4 hover:underline" href={repository ?? website ?? undefined}>{id}</a>
              <p className="mt-1 text-muted-foreground">{review}</p>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
