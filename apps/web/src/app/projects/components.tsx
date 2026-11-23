"use client";

import { useState } from "react";
import type { ComponentKind, ComponentRecord } from "@ui-lab/contracts";
import { Badge } from "@ui-lab/ui/badge";
import { Button } from "@ui-lab/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@ui-lab/ui/dialog";
import { Input } from "@ui-lab/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-lab/ui/select";
import { confidenceLabels } from "./labels";
import { ComponentDesignAnalysis } from "./design-analysis";
import { InventoryTable } from "./inventory-table";

const kindLabels: Record<ComponentKind, string> = {
  custom: "项目组件",
  page: "页面组件",
  "third-party": "第三方组件",
  native: "原生元素",
  unknown: "未识别",
};

const filters = [
  ["project", "项目与页面组件"],
  ["all", "全部类型"],
  ...Object.entries(kindLabels),
];

function ComponentDetails({ component, projectId }: { component: ComponentRecord; projectId: string }) {
  const related = [...new Set(component.usages.flatMap(({ routes }) => routes))].sort();
  return (
    <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle>{component.name}</DialogTitle>
        <DialogDescription className="break-all" title={component.relativePath}>
          {kindLabels[component.kind]} · {component.relativePath}{component.line && `:${component.line}`}
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">置信度：{confidenceLabels[component.confidence]}</Badge>
        <Badge variant="secondary">JSX 使用 {component.usageCount} 次</Badge>
      </div>
      <div className="grid gap-5 border-t border-border pt-4 text-sm sm:grid-cols-2">
        <section>
          <h3 className="mb-2 font-semibold">属性（Props）</h3>
          {component.props.length ? (
            <dl className="grid gap-2">
              {component.props.map((prop) => (
                <div className="grid gap-0.5 rounded-md bg-muted px-3 py-2" key={prop.name}>
                  <dt><code>{prop.name}</code>{prop.required ? " · 必填" : ""}</dt>
                  <dd className="break-all text-muted-foreground">{prop.type}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="text-muted-foreground">未识别到静态属性。</p>}
        </section>
        <section>
          <h3 className="mb-2 font-semibold">变体</h3>
          {component.variants.length ? (
            <dl className="grid gap-2">
              {component.variants.map((variant, index) => (
                <div key={`${variant.name}-${index}`}>
                  <dt className="font-mono">{variant.name}</dt>
                  <dd className="break-all text-muted-foreground">{variant.options.join(", ")}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="text-muted-foreground">未识别到静态变体。</p>}
          <h3 className="mt-4 mb-2 font-semibold">样式摘要</h3>
          <p className="text-muted-foreground">{component.styleSummary.join(", ") || "未识别到静态样式信息。"}</p>
        </section>
        <section>
          <h3 className="mb-2 font-semibold">依赖</h3>
          <p className="break-all text-muted-foreground">{component.dependencies.join(", ") || "未识别到直接导入。"}</p>
        </section>
        <section>
          <h3 className="mb-2 font-semibold">相关页面</h3>
          {related.length ? (
            <ul className="flex flex-wrap gap-1.5">
              {related.map((route) => <li key={route}><Badge className="break-all" variant="secondary">{route}</Badge></li>)}
            </ul>
          ) : <p className="text-muted-foreground">未识别到关联路由。</p>}
        </section>
      </div>
      <section className="border-t border-border pt-4 text-sm">
        <h3 className="mb-2 font-semibold">使用位置</h3>
        {component.usages.length ? (
          <ul className="grid max-h-48 gap-1 overflow-y-auto">
            {component.usages.map((usage, index) => (
              <li className="break-all text-muted-foreground" key={`${usage.relativePath}:${usage.line}:${index}`}>
                <code>{usage.relativePath}{usage.line && `:${usage.line}`}</code>
                {usage.routes.length > 0 && <span> · {usage.routes.join(", ")} （置信度：{confidenceLabels[usage.confidence]}）</span>}
              </li>
            ))}
          </ul>
        ) : <p className="text-muted-foreground">未识别到 JSX 使用位置。</p>}
        {component.usageCount > component.usages.length && <p className="mt-2 text-muted-foreground">显示前 {component.usages.length} 处使用位置。</p>}
      </section>
      {(component.kind === "custom" || component.kind === "page")
        && <ComponentDesignAnalysis projectId={projectId} componentId={component.id} />}
    </DialogContent>
  );
}

export function ComponentInventory({ components, projectId }: { components: ComponentRecord[]; projectId: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("project");
  const [limit, setLimit] = useState(60);
  const normalized = query.trim().toLowerCase();

  const filtered = components.filter((component) => {
    const matches = filter === "all" || component.kind === filter ||
      (filter === "project" && (component.kind === "custom" || component.kind === "page"));
    return matches && component.name.toLowerCase().includes(normalized);
  });

  return (
    <div className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-0 flex-1 gap-1.5 text-sm sm:max-w-sm">
          按组件名称搜索
          <Input type="search" value={query} placeholder="搜索组件"
            onChange={(event) => { setQuery(event.target.value); setLimit(60); }} />
        </label>
        <div className="grid gap-1.5 text-sm">
          <label htmlFor="component-type">组件类型</label>
          <Select value={filter} onValueChange={(value) => { setFilter(value); setLimit(60); }}>
            <SelectTrigger id="component-type" className="max-w-[calc(100vw-2rem)]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {filters.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        共 {filtered.length} 个组件
      </p>
      {filtered.length > 0 ? (
        <InventoryTable label="组件目录" columns={["组件", "类型", "JSX 使用次数", "置信度"]}>
          {filtered.slice(0, limit).map((component) => (
            <tr key={component.id}>
              <td>
                <Dialog>
                  <DialogTrigger asChild>
                    <button type="button" className="component-detail-trigger">{component.name}</button>
                  </DialogTrigger>
                  <ComponentDetails component={component} projectId={projectId} />
                </Dialog>
                <code className="block break-all text-xs text-muted-foreground">{component.relativePath}</code>
              </td>
              <td>{kindLabels[component.kind]}</td>
              <td className="tabular-nums">{component.usageCount}</td>
              <td><Badge variant="outline">{confidenceLabels[component.confidence]}</Badge></td>
            </tr>
          ))}
        </InventoryTable>
      ) : (
        <p className="rounded-md border bg-card p-4 text-sm text-muted-foreground">没有符合当前搜索和筛选条件的组件。</p>
      )}
      {filtered.length > limit && (
        <Button className="w-fit" variant="outline" onClick={() => setLimit((current) => current + 60)}>显示更多组件</Button>
      )}
    </div>
  );
}
