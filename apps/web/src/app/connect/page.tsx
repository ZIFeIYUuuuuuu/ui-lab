import { Plug } from "lucide-react";
import { EmptyState, PageHeading } from "@/components/workspace/page-content";

export const metadata = { title: "Local Agent" };

export default function ConnectionPage() {
  return (
    <>
      <PageHeading title="Local Agent" description="Connection setup for your local development environment." />
      <section aria-label="Connection status">
        <EmptyState icon={<Plug size={19} aria-hidden="true" />} title="Disconnected"
          description="Connecting this workspace to Codex through the Local Agent is planned for a future release." />
      </section>
    </>
  );
}
