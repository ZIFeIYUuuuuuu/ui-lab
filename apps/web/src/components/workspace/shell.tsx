"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Compass, House, Plug } from "lucide-react";
import type { ReactNode } from "react";
import { Sidebar } from "@ui-lab/ui/sidebar";
import { connectionLabels, useAgent } from "@/components/agent/provider";
import { WorkspaceControls } from "./controls";
import { sections } from "./sections";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname.startsWith("/component-preview/frame/") ? children : <WorkspaceChrome pathname={pathname}>{children}</WorkspaceChrome>;
}

function WorkspaceChrome({ children, pathname }: { children: ReactNode; pathname: string }) {
  const { state } = useAgent();
  const agentLabel = connectionLabels[state.status];
  const current = sections.find((section) => {
    const path = section.slug === "component-libraries" ? "/libraries" : `/${section.slug}`;
    return pathname === path || pathname.startsWith(path + "/");
  });
  const explorer = pathname === "/components" || pathname.startsWith("/components/");
  const title = explorer ? "组件探索器" : current?.title ?? (pathname === "/connect" ? "Local Agent" : "Overview");

  return (
    <div className="workspace">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Sidebar className="workspace-sidebar">
        <Link href="/" className="brand">
          <span className="brand-mark"><Box size={19} aria-hidden="true" /></span>
          <span>UI Lab</span>
        </Link>
        <nav className="workspace-nav" aria-label="Workspace">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>
            <House size={17} aria-hidden="true" /> Overview
          </Link>
          {sections.map(({ slug, title, icon: Icon }) => (
            <Link key={slug} href={slug === "component-libraries" ? "/libraries" : `/${slug}`} aria-current={current?.slug === slug ? "page" : undefined}>
              <Icon size={17} aria-hidden="true" /> {title}
            </Link>
          ))}
          <Link href="/components" aria-current={explorer ? "page" : undefined}>
            <Compass size={17} aria-hidden="true" /> 组件探索器
          </Link>
        </nav>
        <Link href="/connect" className="sidebar-agent" data-status={state.status} aria-current={pathname === "/connect" ? "page" : undefined}>
          <Plug size={17} aria-hidden="true" />
          <span>Local Agent</span>
          <span className="status-dot" aria-hidden="true" />
          <span className="sr-only">{agentLabel}</span>
        </Link>
      </Sidebar>
      <div className="workspace-main">
        <header className="workspace-header">
          <span className="breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span>{title}</span>
          <div className="header-controls">
            <Link href="/connect" className="agent-status" data-status={state.status}><span className="status-dot" aria-hidden="true" /> {agentLabel}</Link>
            <WorkspaceControls />
          </div>
        </header>
        <main className="workspace-content" id="main-content" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
