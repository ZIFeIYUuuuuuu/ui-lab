import type { ScanResult } from "@ui-lab/contracts";
import { Badge } from "@ui-lab/ui/badge";
import { Card, CardContent } from "@ui-lab/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@ui-lab/ui/tabs";
import { ComponentInventory } from "./components";
import { confidenceLabels, dependencyLabels, themeLabel, tokenLabels } from "./labels";
import { InventoryTable } from "./inventory-table";

function Overview({ report }: { report: ScanResult }) {
  const { manifest, codex } = report;
  const facts: Array<[string, string | undefined]> = [
    ["框架", manifest.frameworks.join(", ")],
    ["语言", manifest.languages.join(", ")],
    ["样式方案", manifest.styling.join(", ")],
    ["构建工具", manifest.buildTools.join(", ")],
    ["包管理器", manifest.packageManager],
    ["Node.js 版本要求", manifest.nodeRequirement],
    ["锁文件", manifest.lockfiles.join(", ")],
    ["主题提供器", manifest.themeProviders.join(", ")],
    ["主题", manifest.themes.map(themeLabel).join("、")],
  ];
  const counts = [
    ["已分析文件", report.filesAnalyzed],
    ["路由", report.routes.length],
    ["项目组件", report.components.filter(({ kind }) => kind === "page" || kind === "custom").length],
    ["设计令牌", report.tokens.length],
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
            <h3 className="font-semibold">项目画像</h3>
            <dl className="inspection-facts">
              {facts.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value || "未检测到"}</dd></div>
              ))}
            </dl>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="grid gap-3 px-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold">Codex 分析</h3>
              <Badge variant="outline" role="status">
                {codex?.status === "completed" ? "Codex 分析完成" : codex?.status === "failed" ? "Codex 分析失败" : "正在分析"}
              </Badge>
            </div>
            {codex?.status === "completed" ? (
              <>
                <p>{codex.summary}</p>
                <p className="text-muted-foreground">Codex {codex.version} · {codex.platform} · {codex.permissionProfile}</p>
              </>
            ) : (
              <p className="text-muted-foreground">{codex?.status === "failed" ? codex.error.message
                : "本地报告已就绪，Codex 正在分析框架名称和统计数量。"}</p>
            )}
          </CardContent>
        </Card>
      </div>
      {manifest.dependencies.length > 0 && (
        <details className="rounded-lg border bg-card px-4 py-3">
          <summary className="w-fit cursor-pointer font-medium">声明的依赖（{manifest.dependencies.length}）</summary>
          <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
            {manifest.dependencies.map((dependency) => (
              <li className="break-all text-muted-foreground" key={dependency.name}>
                <code>{dependency.name}</code>{dependency.version && ` ${dependency.version}`} · {dependencyLabels[dependency.category]}
              </li>
            ))}
          </ul>
        </details>
      )}
      {report.warnings.length > 0 && (
        <details className="rounded-lg border bg-card px-4 py-3 text-sm">
          <summary className="w-fit cursor-pointer font-medium">扫描说明（{report.warnings.length}）</summary>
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
      <div className="section-heading"><h2 id="inventory-heading">项目报告</h2></div>
      <Tabs defaultValue="overview" className="gap-4">
        <TabsList aria-label="报告栏目" className="grid h-auto w-full grid-cols-2 gap-1 sm:flex sm:w-fit">
          <TabsTrigger className="h-8" value="overview">概览</TabsTrigger>
          <TabsTrigger className="h-8" value="routes">路由</TabsTrigger>
          <TabsTrigger className="h-8" value="components">组件</TabsTrigger>
          <TabsTrigger className="h-8" value="tokens">设计令牌</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><Overview report={report} /></TabsContent>
        <TabsContent value="routes">
          {report.routes.length ? (
            <InventoryTable label="识别到的路由" columns={["路径", "框架", "来源", "置信度"]}>
              {report.routes.map((route, index) => (
                <tr key={`${route.framework}:${route.path}:${index}`}>
                  <td><code className="break-all">{route.path}</code></td>
                  <td>{route.framework}</td>
                  <td><code className="break-all text-muted-foreground">{route.relativePath}{route.line && `:${route.line}`}</code></td>
                  <td><Badge variant="outline">{confidenceLabels[route.confidence]}</Badge></td>
                </tr>
              ))}
            </InventoryTable>
          ) : <p className="text-sm text-muted-foreground">未识别到静态路由。</p>}
        </TabsContent>
        <TabsContent value="components"><ComponentInventory components={report.components} projectId={report.projectId} /></TabsContent>
        <TabsContent value="tokens">
          {report.tokens.length ? (
            <InventoryTable label="识别到的设计令牌" columns={["令牌", "值", "分类", "主题", "来源"]}>
              {report.tokens.map((token, index) => (
                <tr key={`${token.relativePath}:${token.line}:${token.name}:${index}`}>
                  <td><code className="whitespace-nowrap">{token.name}</code></td>
                  <td><code className="whitespace-nowrap">{token.value}</code></td>
                  <td>{tokenLabels[token.category]}</td>
                  <td>{token.theme ? themeLabel(token.theme) : "默认"}</td>
                  <td><code className="break-all text-muted-foreground">{token.relativePath}{token.line && `:${token.line}`}</code></td>
                </tr>
              ))}
            </InventoryTable>
          ) : <p className="text-sm text-muted-foreground">未识别到 CSS 变量或静态 Tailwind 令牌。</p>}
        </TabsContent>
      </Tabs>
    </section>
  );
}
