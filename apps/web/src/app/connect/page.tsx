import { Plug } from "lucide-react";
import { agentSession } from "@/components/workspace/agent-session";
import { EmptyState, PageHeading } from "@/components/workspace/page-content";

export const metadata = { title: "Local Agent" };

export default function ConnectionPage() {
  return (
    <>
      <PageHeading title="Local Agent" description="Connection setup for your local development environment." />
      <section aria-label="Connection status">
        <EmptyState
          icon={<Plug size={19} aria-hidden="true" />}
          title={agentSession.status[0].toUpperCase() + agentSession.status.slice(1)}
          description="Connecting this workspace to Codex through the Local Agent is planned for a future release."
        />
      </section>
      <section className="workspace-section" aria-labelledby="diagnostics-heading">
        <div className="section-heading"><h2 id="diagnostics-heading">Check your local environment</h2></div>
        <p className="mb-3 text-muted-foreground">From the UI Lab checkout, run the diagnostics command to check Node.js and Codex on your PATH.</p>
        <pre className="w-fit rounded-md border bg-card px-4 py-3 text-sm"><code>pnpm agent doctor</code></pre>
      </section>
    </>
  );
}
