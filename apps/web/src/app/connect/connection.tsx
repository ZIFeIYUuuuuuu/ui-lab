"use client";

import { useState, type FormEvent } from "react";
import { Plug } from "lucide-react";
import { Button } from "@ui-lab/ui/button";
import { Input } from "@ui-lab/ui/input";
import { connectionLabels, useAgent } from "@/components/agent/provider";
import { EmptyState } from "@/components/workspace/page-content";

export function Connection() {
  const { state, canPair, hasSession, markNotInstalled, pair, endSession } = useAgent();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string>();
  const offline = state.status === "not-running" || state.status === "not-installed";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const submitted = code.trim();
    setCode("");
    setFeedback(await pair(submitted));
    setBusy(false);
  }

  async function close(reason: "disconnect" | "revoke") {
    setBusy(true);
    setFeedback(await endSession(reason));
    setBusy(false);
  }

  return (
    <>
      <section aria-label="连接状态" aria-live="polite">
        <EmptyState
          icon={<Plug size={19} aria-hidden="true" />}
          title={connectionLabels[state.status]}
          description={
            state.status === "error" ? state.message
              : state.status === "connected" ? "当前标签页已连接到本地代理。"
              : state.status === "scanning" ? "本地代理正在扫描已授权的项目。"
              : state.status === "awaiting-pairing" ? "粘贴代理终端显示的一次性配对码。"
              : offline ? "浏览器未能连接本机的代理端口。"
              : state.status === "revoked" ? "原会话及其目录授权已失效。"
              : "请在代理终端生成新的配对码。"
          }
        />
      </section>
      <section className="workspace-section" aria-label="管理连接">
        {canPair && !hasSession && (
          <form className="flex max-w-lg flex-wrap items-end gap-3" onSubmit={submit}>
            <label className="grid flex-1 gap-2 text-sm">
              配对码
              <Input value={code} onChange={(event) => setCode(event.target.value)} type="password"
                autoComplete="off" spellCheck={false} maxLength={64} required />
            </label>
            <Button type="submit" disabled={busy || code.trim().length !== 32}>配对</Button>
          </form>
        )}
        {hasSession && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={busy} onClick={() => void close("disconnect")}>断开连接</Button>
            <Button variant="destructive" disabled={busy} onClick={() => void close("revoke")}>撤销授权</Button>
          </div>
        )}
        {feedback && <p role="alert" className="mt-3 text-sm text-muted-foreground">{feedback}</p>}
        {state.status === "not-running" && (
          <Button variant="link" onClick={markNotInstalled}>我还未安装本地代理</Button>
        )}
      </section>
      <section className="workspace-section" aria-labelledby="agent-start-heading">
        <div className="section-heading"><h2 id="agent-start-heading">启动本地代理</h2></div>
        <p className="mb-3 text-muted-foreground">
          {state.status === "not-installed" ? "在 UI Lab 项目目录先运行 pnpm install，再启动本地代理。" :
            "在 UI Lab 项目目录运行下方命令。保持终端打开，输入 pair 可获取新的配对码。"}
        </p>
        <pre className="w-fit rounded-md border bg-card px-4 py-3 text-sm"><code>pnpm agent serve</code></pre>
        <p className="mt-3 text-sm text-muted-foreground">运行 <code>pnpm agent doctor</code> 检查本地环境。</p>
      </section>
    </>
  );
}
