"use client";

import { useState } from "react";
import type { ComponentKind, ComponentRecord } from "@ui-lab/contracts";
import { Badge } from "@ui-lab/ui/badge";
import { Button } from "@ui-lab/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@ui-lab/ui/dialog";
import { Input } from "@ui-lab/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-lab/ui/select";
import { ComponentDesignAnalysis } from "./design-analysis";
import { InventoryTable } from "./inventory-table";

const kindLabels: Record<ComponentKind, string> = {
  custom: "Project component",
  page: "Page component",
  "third-party": "Third-party",
  native: "Native element",
  unknown: "Unresolved",
};

const filters = [
  ["project", "Project and page components"],
  ["all", "All types"],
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
        <Badge variant="outline">{component.confidence} confidence</Badge>
        <Badge variant="secondary">{component.usageCount} JSX {component.usageCount === 1 ? "use" : "uses"}</Badge>
      </div>
      <div className="grid gap-5 border-t border-border pt-4 text-sm sm:grid-cols-2">
        <section>
          <h3 className="mb-2 font-semibold">Props</h3>
          {component.props.length ? (
            <dl className="grid gap-2">
              {component.props.map((prop) => (
                <div className="grid gap-0.5 rounded-md bg-muted px-3 py-2" key={prop.name}>
                  <dt><code>{prop.name}</code>{prop.required ? " · required" : ""}</dt>
                  <dd className="break-all text-muted-foreground">{prop.type}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="text-muted-foreground">No static props identified.</p>}
        </section>
        <section>
          <h3 className="mb-2 font-semibold">Variants</h3>
          {component.variants.length ? (
            <dl className="grid gap-2">
              {component.variants.map((variant, index) => (
                <div key={`${variant.name}-${index}`}>
                  <dt className="font-mono">{variant.name}</dt>
                  <dd className="break-all text-muted-foreground">{variant.options.join(", ")}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="text-muted-foreground">No static variants identified.</p>}
          <h3 className="mt-4 mb-2 font-semibold">Style summary</h3>
          <p className="text-muted-foreground">{component.styleSummary.join(", ") || "No static styling signals identified."}</p>
        </section>
        <section>
          <h3 className="mb-2 font-semibold">Dependencies</h3>
          <p className="break-all text-muted-foreground">{component.dependencies.join(", ") || "No direct imports identified."}</p>
        </section>
        <section>
          <h3 className="mb-2 font-semibold">Related pages</h3>
          {related.length ? (
            <ul className="flex flex-wrap gap-1.5">
              {related.map((route) => <li key={route}><Badge className="break-all" variant="secondary">{route}</Badge></li>)}
            </ul>
          ) : <p className="text-muted-foreground">No static route association found.</p>}
        </section>
      </div>
      <section className="border-t border-border pt-4 text-sm">
        <h3 className="mb-2 font-semibold">Usage locations</h3>
        {component.usages.length ? (
          <ul className="grid max-h-48 gap-1 overflow-y-auto">
            {component.usages.map((usage, index) => (
              <li className="break-all text-muted-foreground" key={`${usage.relativePath}:${usage.line}:${index}`}>
                <code>{usage.relativePath}{usage.line && `:${usage.line}`}</code>
                {usage.routes.length > 0 && <span> · {usage.routes.join(", ")} ({usage.confidence} confidence)</span>}
              </li>
            ))}
          </ul>
        ) : <p className="text-muted-foreground">No JSX usages identified.</p>}
        {component.usageCount > component.usages.length && <p className="mt-2 text-muted-foreground">Showing the first {component.usages.length} locations.</p>}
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
          Search component names
          <Input type="search" value={query} placeholder="Search components"
            onChange={(event) => { setQuery(event.target.value); setLimit(60); }} />
        </label>
        <div className="grid gap-1.5 text-sm">
          <label htmlFor="component-type">Component type</label>
          <Select value={filter} onValueChange={(value) => { setFilter(value); setLimit(60); }}>
            <SelectTrigger id="component-type" className="max-w-[calc(100vw-2rem)]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {filters.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {filtered.length === 1 ? "1 component" : `${filtered.length} components`}
      </p>
      {filtered.length > 0 ? (
        <InventoryTable label="Component directory" columns={["Component", "Type", "JSX uses", "Confidence"]}>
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
              <td><Badge variant="outline">{component.confidence}</Badge></td>
            </tr>
          ))}
        </InventoryTable>
      ) : (
        <p className="rounded-md border bg-card p-4 text-sm text-muted-foreground">No components match this search and type.</p>
      )}
      {filtered.length > limit && (
        <Button className="w-fit" variant="outline" onClick={() => setLimit((current) => current + 60)}>Show more components</Button>
      )}
    </div>
  );
}
