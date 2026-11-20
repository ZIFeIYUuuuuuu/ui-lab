import Link from "next/link";
import { Folder, Plug } from "lucide-react";
import { EmptyState, PageHeading } from "@/components/workspace/page-content";
import { sections } from "@/components/workspace/sections";

export default function Home() {
  return (
    <>
      <PageHeading
        title="UI Lab"
        description="A design workspace for improving frontend projects with Codex."
      />
      <section className="connect-panel" aria-labelledby="connect-heading">
        <div className="connect-copy">
          <span className="tile-icon connect-icon"><Plug size={19} aria-hidden="true" /></span>
          <h2 id="connect-heading">Connect your development environment</h2>
          <p>Use the Local Agent to work with Codex and your frontend projects on this machine. The Web workspace is currently disconnected.</p>
          <Link className="action-link" href="/connect">View connection setup</Link>
        </div>
        <div className="connect-diagram" aria-hidden="true">
          <div className="diagram-frame diagram-frame-back"></div>
          <div className="diagram-frame diagram-frame-middle"></div>
          <div className="diagram-frame diagram-frame-front"><Plug size={33} strokeWidth={1.35} /></div>
        </div>
      </section>
      <section className="workspace-section" aria-labelledby="recent-heading">
        <div className="section-heading">
          <h2 id="recent-heading">Recent projects</h2>
          <Link href="/projects">View all projects</Link>
        </div>
        <EmptyState icon={<Folder size={19} aria-hidden="true" />} title="No recent projects" description="Projects you open will appear here." />
      </section>
      <section className="workspace-section" aria-labelledby="tools-heading">
        <div className="section-heading"><h2 id="tools-heading">Explore the workspace</h2></div>
        <div className="module-grid">
          {sections.slice(1).map(({ slug, icon: Icon, title, description }) => (
            <Link className="module-card" key={slug} href={`/${slug}`}>
              <span className="tile-icon"><Icon size={19} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
