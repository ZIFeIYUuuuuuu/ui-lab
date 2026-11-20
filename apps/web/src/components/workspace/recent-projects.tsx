"use client";

import Link from "next/link";
import { Folder } from "lucide-react";
import { useAgent } from "@/components/agent/provider";
import { EmptyState } from "./page-content";

export function RecentProjects() {
  const { projects } = useAgent();
  if (!projects.length) {
    return <EmptyState icon={<Folder size={19} aria-hidden="true" />} title="No recent projects" description="Projects you authorize will appear here while connected." />;
  }

  return (
    <ul className="grid gap-2">
      {projects.map(({ project }) => (
        <li key={project.id}>
          <Link href="/projects" className="empty-state hover:bg-muted">
            <span className="tile-icon"><Folder size={19} aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="font-semibold text-foreground!">{project.name}</p>
              <code className="break-all text-xs text-muted-foreground">{project.rootLabel}</code>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
