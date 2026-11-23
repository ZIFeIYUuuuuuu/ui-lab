"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Folder, ScanLine } from "lucide-react";
import type { ProjectSummary } from "@ui-lab/contracts";
import { Badge } from "@ui-lab/ui/badge";
import { Button } from "@ui-lab/ui/button";
import { Card, CardContent } from "@ui-lab/ui/card";
import { Input } from "@ui-lab/ui/input";
import { useAgent } from "@/components/agent/provider";
import { EmptyState } from "@/components/workspace/page-content";
import { ProjectReport } from "./report";

export const statusLabels: Record<ProjectSummary["status"], string> = {
  ready: "待扫描",
  scanning: "正在扫描项目",
  completed: "扫描完成",
  failed: "扫描失败",
};

export function ProjectWorkspace() {
  const { state, projects, authorize, scan } = useAgent();
  const [directory, setDirectory] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string>();

  const connected = state.status === "connected" || state.status === "scanning";
  const inspection = projects[0];

  async function authorizeDirectory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const error = await authorize(directory.trim());
    if (!error) setDirectory("");
    setFeedback(error);
    setBusy(false);
  }

  async function scanProject(id: string) {
    setBusy(true);
    setFeedback(await scan(id));
    setBusy(false);
  }

  if (!connected) {
    return (
      <EmptyState
        icon={<Folder size={19} aria-hidden="true" />}
        title="连接本地代理"
        description="连接本地代理后即可授权并扫描目录。"
      >
        <Button asChild variant="outline"><Link href="/connect">前往连接</Link></Button>
      </EmptyState>
    );
  }

  if (!inspection) {
    return (
      <Card className="max-w-2xl">
        <CardContent className="grid gap-4">
          <div className="grid gap-1.5">
            <Folder size={22} className="mb-1 text-muted-foreground" aria-hidden="true" />
            <h2 className="text-lg font-semibold">授权项目</h2>
            <p className="text-sm text-muted-foreground">
              请输入包含 package.json 的项目目录绝对路径。本次会话仅获得只读权限。
            </p>
          </div>
          <form className="grid gap-3" onSubmit={authorizeDirectory}>
            <label className="grid gap-2 text-sm">
              项目绝对路径
              <Input value={directory} onChange={(event) => setDirectory(event.target.value)}
                placeholder="/Users/you/projects/frontend" autoComplete="off" spellCheck={false} required maxLength={4096} />
            </label>
            <Button className="w-fit" type="submit" disabled={busy || !directory.trim()}>
              {busy ? "正在授权…" : "授权目录"}
            </Button>
          </form>
          {feedback && <p role="alert" className="text-sm text-muted-foreground">{feedback}</p>}
        </CardContent>
      </Card>
    );
  }

  const { project, report } = inspection;
  const scanning = project.status === "scanning";

  return (
    <div className="grid min-w-0 gap-7">
      <section aria-labelledby="projects-heading">
        <div className="section-heading">
          <h2 id="projects-heading">已授权项目</h2>
          <Link href="/connect">管理连接</Link>
        </div>
        <Card className="py-4">
          <CardContent className="flex flex-wrap items-start justify-between gap-5 px-4 sm:px-6">
            <div className="flex min-w-0 items-start gap-3">
              <span className="tile-icon"><Folder size={19} aria-hidden="true" /></span>
              <div className="grid min-w-0 gap-2">
                <div>
                  <h3 className="break-words text-base font-semibold">{project.name}</h3>
                  <code className="break-all text-xs text-muted-foreground">{project.rootLabel}</code>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[...new Set([...project.frameworks, ...project.stack])].map((item) => (
                    <Badge key={item} variant="secondary">{item}</Badge>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" role="status">{statusLabels[project.status]}</Badge>
                  {project.scannedAt
                    ? <time dateTime={project.scannedAt}>上次扫描 {new Date(project.scannedAt).toLocaleString("zh-CN")}</time>
                    : <span>暂无扫描记录</span>}
                </div>
              </div>
            </div>
            <Button disabled={busy || scanning} onClick={() => void scanProject(project.id)}>
              <ScanLine aria-hidden="true" /> {scanning ? "正在扫描…" : "扫描项目"}
            </Button>
          </CardContent>
        </Card>
        {feedback && <p role="alert" className="mt-3 text-sm text-muted-foreground">{feedback}</p>}
        {project.error && <p role="alert" className="mt-3 text-sm text-muted-foreground">{project.error.message}</p>}
      </section>
      {report ? <ProjectReport key={report.scanVersion} report={report} /> : (
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {scanning ? "正在读取已授权的项目目录…" : "扫描后可查看本地报告。Codex 仅接收框架名称和统计数量。"}
        </p>
      )}
    </div>
  );
}
