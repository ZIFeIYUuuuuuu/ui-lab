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
      <section aria-label="Connection status" aria-live="polite">
        <EmptyState
          icon={<Plug size={19} aria-hidden="true" />}
          title={connectionLabels[state.status]}
          description={
            state.status === "error" ? state.message
              : state.status === "connected" ? "This tab has a live session with the Local Agent."
              : state.status === "scanning" ? "The Local Agent is inspecting an authorized project."
              : state.status === "awaiting-pairing" ? "Paste the one-time code shown in the Agent terminal."
              : offline ? "This browser could not reach the Local Agent at its loopback address."
              : state.status === "revoked" ? "The previous session and its grants are invalid."
              : "To connect, generate a fresh code in the Agent terminal."
          }
        />
      </section>
      <section className="workspace-section" aria-label="Manage connection">
        {canPair && !hasSession && (
          <form className="flex max-w-lg flex-wrap items-end gap-3" onSubmit={submit}>
            <label className="grid flex-1 gap-2 text-sm">
              Pairing code
              <Input value={code} onChange={(event) => setCode(event.target.value)} type="password"
                autoComplete="off" spellCheck={false} maxLength={64} required />
            </label>
            <Button type="submit" disabled={busy || code.trim().length !== 32}>Pair Agent</Button>
          </form>
        )}
        {hasSession && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={busy} onClick={() => void close("disconnect")}>Disconnect</Button>
            <Button variant="destructive" disabled={busy} onClick={() => void close("revoke")}>Revoke authorization</Button>
          </div>
        )}
        {feedback && <p role="alert" className="mt-3 text-sm text-muted-foreground">{feedback}</p>}
        {state.status === "not-running" && (
          <Button variant="link" onClick={markNotInstalled}>I haven’t installed the Agent</Button>
        )}
      </section>
      <section className="workspace-section" aria-labelledby="agent-start-heading">
        <div className="section-heading"><h2 id="agent-start-heading">Start the Local Agent</h2></div>
        <p className="mb-3 text-muted-foreground">
          {state.status === "not-installed" ? "In the UI Lab checkout, run pnpm install first. Then start the Agent." :
            "Run this in the UI Lab checkout. Leave the terminal open and type pair for a fresh code."}
        </p>
        <pre className="w-fit rounded-md border bg-card px-4 py-3 text-sm"><code>pnpm agent serve</code></pre>
        <p className="mt-3 text-sm text-muted-foreground">Use <code>pnpm agent doctor</code> to check your environment.</p>
      </section>
    </>
  );
}
