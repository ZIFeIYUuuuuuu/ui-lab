"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@ui-lab/ui/badge";
import { Button } from "@ui-lab/ui/button";
import { Input } from "@ui-lab/ui/input";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@ui-lab/ui/dialog";
import { motionLabels, motionPolicy } from "../component-preview/motion-policy";
import { drawerPreview, sourceLabels } from "../component-preview/definitions";
import { Comparison } from "./comparison";
import { InlinePreview } from "../component-preview/inline-preview";
import { componentPath, facets, queryString, type Entry, type ExplorerQuery, type Facet, type FacetOptions, type GallerySummary, type Result } from "./model";

const galleryColumns = "grid-cols-1 min-[780px]:grid-cols-2 min-[1320px]:grid-cols-3 min-[1780px]:grid-cols-4";
const pageSize = 64;
const keys = Object.keys(facets) as Facet[];
const selectClass = "h-control min-w-0 rounded-md border border-input bg-background px-2 text-sm";

function FiltersPanel({ options, query, update, scope }: {
  options: FacetOptions; query: ExplorerQuery; update: (key: Facet, value: string) => void; scope: string;
}) {
  return <div className="grid gap-3">{keys.map((key) => (
    <label htmlFor={`${scope}-${key}`} key={key} className="grid gap-1 text-sm">
      <span className="font-medium">{facets[key]}</span>
      <select id={`${scope}-${key}`} className={selectClass + " w-full"} value={query[key] ?? ""} onChange={(event) => update(key, event.target.value)}>
        <option value="">全部</option>
        {options[key].map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  ))}</div>;
}

export function Explorer({ initial, initialResult, options, gallery }: { initial: ExplorerQuery; initialResult?: Result; options: FacetOptions; gallery: GallerySummary }) {
  const [query, setQuery] = useState(initial);
  const [draft, setDraft] = useState(initial.q);
  const [results, setResults] = useState(initialResult);
  const [status, setStatus] = useState<"loading" | "done" | "error">(initialResult ? "done" : "loading");
  const [revision, retry] = useState(0);
  const [selected, setSelected] = useState<Entry[]>([]);
  const params = queryString(query);
  const [shown, setShown] = useState({ params, count: pageSize });
  const visibleCount = shown.params === params ? shown.count : pageSize;
  const detailSuffix = params ? `?return=${encodeURIComponent(params)}` : "";
  const active = keys.filter((key) => query[key]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const q = draft.trim();
      setQuery((current) => current.q === q ? current : { ...current, q });
    }, 320);
    return () => clearTimeout(timer);
  }, [draft]);

  useEffect(() => {
    const url = "/components" + (params ? `?${params}` : "");
    if (location.pathname === "/components" && location.pathname + location.search !== url) history.replaceState(null, "", url);
  }, [params]);

  useEffect(() => {
    if (initialResult && params === queryString(initial) && revision === 0) { setResults(initialResult); setStatus("done"); return; }
    const controller = new AbortController();
    setStatus("loading");
    void fetch(`/api/component-explorer?${params}`, { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error();
      const data: Result = await response.json();
      if (!controller.signal.aborted) { setResults(data); setStatus("done"); }
    }).catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [params, revision, initial, initialResult]);

  function submit(event: FormEvent) {
    event.preventDefault();
    setQuery((current) => ({ ...current, q: draft.trim() }));
  }

  function clearSearch() {
    setDraft("");
    setQuery((current) => ({ ...current, q: "" }));
  }

  function clear() {
    setDraft("");
    setQuery({ q: "", view: query.view, sort: "relevance" });
  }

  function filter(key: Facet, value: string) {
    setQuery((current) => ({ ...current, [key]: value || undefined }));
  }

  function toggle(entry: Entry) {
    setSelected((current) => current.some(({ id }) => id === entry.id)
      ? current.filter(({ id }) => id !== entry.id) : current.length < 4 ? [...current, entry] : current);
  }

  return (
    <div data-component-gallery>
      <nav aria-label="主要分类导航" className="mb-4 flex flex-wrap gap-2">
        <Button size="sm" variant={!query.group ? "secondary" : "outline"} aria-pressed={!query.group} onClick={() => filter("group", "")}>全部分类</Button>
        {options.group.map(({ value, label }) => <Button key={value} size="sm" variant={query.group === value ? "secondary" : "outline"}
          aria-pressed={query.group === value} onClick={() => filter("group", value)}>{label}</Button>)}
      </nav>
      <p aria-label="展厅统计" className="mb-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span>全部 {gallery.total}</span><span>站内预览 {gallery.available}</span>
        <span>自动播放 {gallery.policies.AUTO}</span><span>悬停互动 {gallery.policies.HOVER}</span>
        <span>入场一次 {gallery.policies.ONCE}</span><span>直接交互 {gallery.policies.INTERACTIVE}</span>
        <span>暂不可用 {gallery.unavailable}</span>
      </p>
      <form className="mb-5 flex flex-wrap gap-2" role="search" onSubmit={submit}>
        <Input type="search" aria-label="搜索组件" value={draft} onChange={(event) => setDraft(event.target.value)}
          maxLength={200} placeholder="例如：鼠标跟随光效的 Card" className="min-w-[12rem] flex-1" />
        {draft && <Button variant="ghost" onClick={clearSearch} aria-label="清除搜索"><X aria-hidden="true" /></Button>}
        <Button type="submit"><Search aria-hidden="true" /> 搜索</Button>
      </form>
      {!query.q && active.length === 0 && query.view === "grid" && gallery.featured.length > 0 && <section className="mb-8" aria-labelledby="featured-motion">
        <h2 id="featured-motion" className="mb-3 text-lg font-semibold">动效精选</h2>
        <ul className={`grid gap-3 ${galleryColumns}`}>
          {gallery.featured.map((entry) => <li key={entry.id} className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
            <InlinePreview name={entry.name} definition={entry.preview} featured />
            <div className="flex flex-wrap items-center gap-2 p-3">
              <Link className="mr-auto text-sm font-semibold underline-offset-4 hover:underline" prefetch={false} href={componentPath(entry.id)}>{entry.name}</Link>
              <span className="text-xs text-muted-foreground">{motionLabels[motionPolicy(entry.id)]}</span>
            </div>
          </li>)}
        </ul>
      </section>}
      <div className="grid items-start gap-5 xl:grid-cols-[10.5rem_minmax(0,1fr)]">
        <aside className="hidden rounded-xl border border-border bg-card p-4 xl:block" aria-label="组件筛选">
          <h2 className="mb-3 font-semibold">筛选组件</h2>
          <FiltersPanel options={options} query={query} update={filter} scope="desktop" />
        </aside>
        <section className="min-w-0" aria-label="组件结果">
          <div className="flex flex-wrap items-center gap-2">
            <Dialog>
              <DialogTrigger asChild><Button variant="outline" className="xl:hidden"><SlidersHorizontal aria-hidden="true" /> 筛选组件</Button></DialogTrigger>
              <DialogContent className="bottom-0 top-auto max-h-[90dvh] translate-y-0 rounded-b-none">
                <DialogTitle>筛选组件</DialogTitle><DialogDescription>组合筛选条件以缩小搜索范围。</DialogDescription>
                <FiltersPanel options={options} query={query} update={filter} scope="mobile" />
                <DialogClose asChild><Button>查看结果</Button></DialogClose>
              </DialogContent>
            </Dialog>
            <p aria-live="polite" className="mr-auto text-sm text-muted-foreground">
              {status === "loading" ? "正在检索…" : status === "done" && results ? `共 ${results.total} 个组件` : ""}
            </p>
            <select aria-label="排序" className={`${selectClass} w-auto`} value={query.sort} onChange={(event) =>
              setQuery((current) => ({ ...current, sort: event.target.value as ExplorerQuery["sort"] }))}>
              <option value="relevance">相关度</option><option value="name">名称</option><option value="dependencies">依赖较少</option>
            </select>
            <Button variant="outline" size="icon" aria-label="网格视图" aria-pressed={query.view === "grid"}
              onClick={() => setQuery((current) => ({ ...current, view: "grid" }))}><LayoutGrid /></Button>
            <Button variant="outline" size="icon" aria-label="列表视图" aria-pressed={query.view === "list"}
              onClick={() => setQuery((current) => ({ ...current, view: "list" }))}><List /></Button>
          </div>
          {(active.length > 0 || query.q) && <div className="mt-2 flex flex-wrap items-center gap-2">
            {active.map((key) => <Button key={key} size="sm" variant="outline" onClick={() => filter(key, "")}>
              <span className="sr-only">移除筛选 </span>{facets[key]} · {options[key].find(({ value }) => value === query[key])?.label ?? query[key]} <X />
            </Button>)}
            <Button variant="ghost" size="sm" onClick={clear}>清除筛选</Button>
          </div>}
          {status === "done" && query.q && results?.semantic === "degraded" &&
            <p className="mt-2 text-xs text-muted-foreground">本地语义模型不可用，正在使用关键词与能力标签检索。</p>}
          {status === "error" ? <div role="alert" className="mt-4 rounded-xl border border-border p-5">
            <p className="mb-3">暂时无法检索组件。</p><Button onClick={() => retry((value) => value + 1)}>重试</Button>
          </div> : status === "done" && !results?.total ? <div className="mt-4 rounded-xl border border-border p-5">
            <h2 className="font-semibold">没有匹配的组件</h2><p className="mt-1 text-sm text-muted-foreground">试试缩短搜索词，或移除一个筛选条件。</p>
          </div> : <ul aria-label="搜索结果" aria-busy={status === "loading"} className={`mt-4 grid gap-3 ${query.view === "grid" ? galleryColumns : ""}`}>
            {results?.hits.slice(0, visibleCount).map(({ entry, reasons }) => {
              const isSelected = selected.some(({ id }) => id === entry.id);
              return <li key={entry.id} data-component-id={entry.id} className="grid min-w-0 content-start overflow-hidden rounded-xl border border-border bg-card">
                <InlinePreview name={entry.name} definition={entry.preview} />
                <div className="relative isolate grid min-w-0 gap-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><p className="text-xs text-muted-foreground">{entry.library} · {options.group.find(({ value }) => value === entry.group)?.label}{entry.category === "decoration" && " · 装饰原语"}</p>
                    <h2 className="text-lg font-semibold"><Link className="underline-offset-4 hover:underline after:absolute after:inset-0" prefetch={false} href={componentPath(entry.id) + detailSuffix}>{entry.name}</Link></h2>
                  </div>
                  <Badge variant="outline">{entry.license} · {entry.licenseStatus}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{entry.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {[...new Set([entry.framework, ...entry.styling, ...entry.capabilities, ...entry.visual, ...entry.interaction])].map((tag) =>
                    <Badge key={tag} variant="secondary">{tag}</Badge>)}
                </div>
                <p className="text-xs text-muted-foreground">{entry.sourceAccess === "allowed" ? "源码可读取" : "源码仅元数据"} · {sourceLabels[entry.preview.sourceKind]}{entry.preview.sourceKind !== "UNAVAILABLE" && ` · ${motionLabels[motionPolicy(entry.id)]} · Level ${entry.preview.qualityLevel}`}</p>
                <details className="relative z-10 text-xs text-muted-foreground">
                  <summary className="cursor-pointer">匹配依据与来源</summary><ul className="mt-1 list-disc pl-4">{[...new Set(reasons)].map((reason) => <li key={reason}>{reason}</li>)}</ul>
                  <p className="mt-1 flex flex-wrap gap-3"><a className="underline" href={entry.docs}>官方文档</a>
                    {entry.preview.referenceDemoUrl && <a className="underline" href={entry.preview.referenceDemoUrl}>参考演示</a>}
                    {entry.preview.upstream?.files[0] && <a className="underline" href={entry.preview.upstream.files[0].url}>GitHub 源码</a>}
                    {entry.preview.upstream?.notices[0] && <a className="underline" href={entry.preview.upstream.notices[0]}>许可证</a>}</p>
                </details>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
                  <Link className="relative z-10 text-sm underline-offset-4 hover:underline" aria-label={`打开 ${entry.name} 组件详情`} prefetch={false} href={componentPath(entry.id) + detailSuffix}>组件详情</Link>
                  <Button className="relative z-10" size="sm" variant={isSelected ? "secondary" : "ghost"} aria-pressed={isSelected}
                    disabled={!isSelected && selected.length === 4} onClick={() => toggle(entry)}>
                    {isSelected ? "移出比较" : "加入比较"} <span className="sr-only">{entry.name}</span>
                  </Button>
                </div>
                </div>
              </li>;
            })}
          </ul>}
          {status === "done" && results && visibleCount < results.total && <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">已显示 {visibleCount} / {results.total}</span>
            <Button variant="outline" onClick={() => setShown({ params, count: visibleCount + pageSize })}>加载更多组件</Button>
          </div>}
          {!query.q && active.length === 0 && status === "done" && <section className="mt-5 overflow-hidden rounded-xl border border-border bg-card" aria-label="UI Lab 原创示例">
            <InlinePreview name="Drawer" definition={drawerPreview} />
            <div className="p-4"><h2 className="font-semibold">Drawer</h2><p className="text-sm text-muted-foreground">UI Lab 原创 · 附加示例</p></div>
          </section>}
          <div className="sticky bottom-2 mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3">
            <div>
              <p className="text-sm font-semibold">已选 {selected.length} / 4 个组件</p>
              {selected.length > 0 && <div className="mt-1 flex flex-wrap gap-1">
                {selected.map((entry) => <Button key={entry.id} size="sm" variant="ghost" onClick={() => toggle(entry)} aria-label={`取消选择 ${entry.name}`}>{entry.name} <X /></Button>)}
              </div>}
            </div>
            <Comparison entries={selected} stack={query.stack} pathSuffix={detailSuffix} />
          </div>
        </section>
      </div>
    </div>
  );
}
