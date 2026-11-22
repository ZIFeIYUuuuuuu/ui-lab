import type { ScanResult } from "@ui-lab/contracts";
import { Badge } from "@ui-lab/ui/badge";
import { Card, CardContent } from "@ui-lab/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ui-lab/ui/tabs";
import { ComponentInventory } from "./components";
import { InventoryTable } from "./inventory-table";

function Overview({ report }: { report: ScanResult }) {
  const { manifest, codex } = report;
  const facts: Array<[string, string | undefined]> = [
    ["Frameworks", manifest.frameworks.join(", ")],
    ["Languages", manifest.languages.join(", ")],
    ["Styling", manifest.styling.join(", ")],
    ["Build tooling", manifest.buildTools.join(", ")],
    ["Package manager", manifest.packageManager],
    ["Node requirement", manifest.nodeRequirement],
    ["Lockfiles", manifest.lockfiles.join(", ")],
    ["Theme providers", manifest.themeProviders.join(", ")],
    ["Themes", manifest.themes.join(", ")],
  ];
  const counts = [
    ["Analyzed files", report.filesAnalyzed],
    ["Routes", report.routes.length],
    ["Project components", report.components.filter(({ kind }) => kind === "page" || kind === "custom").length],
    ["Design tokens", report.tokens.length],
  ] as const;

  return (
    <div className="grid gap-4">
      <dl className="inspection-metrics">
        {counts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="inspection-overview">
        <Card className="py-4">
          <CardContent className="grid gap-3 px-4">
            <h3 className="font-semibold">Project profile</h3>
            <dl className="inspection-facts">
              {facts.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value || "Not detected"}</dd></div>
              ))}
            </dl>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="grid gap-3 px-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold">Codex analysis</h3>
              <Badge variant="outline" role="status">
                {codex?.status === "completed" ? "Codex complete" : codex?.status === "failed" ? "Codex unavailable" : "Analyzing"}
              </Badge>
            </div>
            {codex?.status === "completed" ? (
              <>
                <p>{codex.summary}</p>
                <p className="text-muted-foreground">Codex {codex.version} · {codex.platform} · {codex.permissionProfile}</p>
              </>
            ) : (
              <p className="text-muted-foreground">{codex?.status === "failed" ? codex.error.message
                : "The local inventory is ready. Codex is analyzing the framework names and counts."}</p>
            )}
          </CardContent>
        </Card>
      </div>
      {manifest.dependencies.length > 0 && (
        <details className="rounded-lg border bg-card px-4 py-3">
          <summary className="w-fit cursor-pointer font-medium">Declared dependencies ({manifest.dependencies.length})</summary>
          <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
            {manifest.dependencies.map((dependency) => (
              <li className="break-all text-muted-foreground" key={dependency.name}>
                <code>{dependency.name}</code>{dependency.version && ` ${dependency.version}`} · {dependency.category}
              </li>
            ))}
          </ul>
        </details>
      )}
      {report.warnings.length > 0 && (
        <details className="rounded-lg border bg-card px-4 py-3 text-sm">
          <summary className="w-fit cursor-pointer font-medium">Scan notes ({report.warnings.length})</summary>
          <ul className="mt-2 grid gap-1 text-muted-foreground">
            {report.warnings.map((warning, index) => (
              <li key={index}>{warning.relativePath && <code>{warning.relativePath} · </code>}{warning.message}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export function ProjectReport({ report }: { report: ScanResult }) {
  return (
    <section className="min-w-0" aria-labelledby="inventory-heading">
      <div className="section-heading"><h2 id="inventory-heading">Project inspection</h2></div>
      <Tabs defaultValue="overview" className="gap-4">
        <TabsList aria-label="Inspection sections" className="grid h-auto w-full grid-cols-2 gap-1 sm:flex sm:w-fit">
          <TabsTrigger className="h-8" value="overview">Overview</TabsTrigger>
          <TabsTrigger className="h-8" value="routes">Routes</TabsTrigger>
          <TabsTrigger className="h-8" value="components">Components</TabsTrigger>
          <TabsTrigger className="h-8" value="tokens">Design Tokens</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><Overview report={report} /></TabsContent>
        <TabsContent value="routes">
          {report.routes.length ? (
            <InventoryTable label="Detected routes" columns={["Path", "Framework", "Source", "Confidence"]}>
              {report.routes.map((route, index) => (
                <tr key={`${route.framework}:${route.path}:${index}`}>
                  <td><code className="break-all">{route.path}</code></td>
                  <td>{route.framework}</td>
                  <td><code className="break-all text-muted-foreground">{route.relativePath}{route.line && `:${route.line}`}</code></td>
                  <td><Badge variant="outline">{route.confidence}</Badge></td>
                </tr>
              ))}
            </InventoryTable>
          ) : <p className="text-sm text-muted-foreground">No static routes were identified.</p>}
        </TabsContent>
        <TabsContent value="components"><ComponentInventory components={report.components} projectId={report.projectId} /></TabsContent>
        <TabsContent value="tokens">
          {report.tokens.length ? (
            <InventoryTable label="Detected design tokens" columns={["Token", "Value", "Group", "Theme", "Source"]}>
              {report.tokens.map((token, index) => (
                <tr key={`${token.relativePath}:${token.line}:${token.name}:${index}`}>
                  <td><code className="whitespace-nowrap">{token.name}</code></td>
                  <td><code className="whitespace-nowrap">{token.value}</code></td>
                  <td>{token.category}</td>
                  <td>{token.theme ?? "Default"}</td>
                  <td><code className="break-all text-muted-foreground">{token.relativePath}{token.line && `:${token.line}`}</code></td>
                </tr>
              ))}
            </InventoryTable>
          ) : <p className="text-sm text-muted-foreground">No CSS variables or static Tailwind tokens were identified.</p>}
        </TabsContent>
      </Tabs>
    </section>
  );
}
