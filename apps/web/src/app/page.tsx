import Link from "next/link";
import { Plug } from "lucide-react";
import { Button } from "@ui-lab/ui/button";
import { ConnectionDiagram } from "@/components/workspace/connection-diagram";
import { RecentProjects } from "@/components/workspace/recent-projects";
import { PageHeading } from "@/components/workspace/page-content";
import { sections } from "@/components/workspace/sections";

export default function Home() {
  return (
    <>
      <PageHeading
        title="UI Lab"
        description="用 Codex 改进前端项目的设计工作台。"
      />
      <section className="connect-panel" aria-labelledby="connect-heading">
        <div className="connect-copy">
          <span className="tile-icon connect-icon"><Plug size={19} aria-hidden="true" /></span>
          <h2 id="connect-heading">连接开发环境</h2>
          <p>通过本地代理，在这台电脑上使用 Codex 分析前端项目。</p>
          <Button className="mt-5" size="lg" asChild><Link href="/connect">前往连接</Link></Button>
        </div>
        <ConnectionDiagram />
      </section>
      <section className="workspace-section" aria-labelledby="recent-heading">
        <div className="section-heading">
          <h2 id="recent-heading">最近项目</h2>
          <Link href="/projects">查看所有项目</Link>
        </div>
        <RecentProjects />
      </section>
      <section className="workspace-section" aria-labelledby="tools-heading">
        <div className="section-heading"><h2 id="tools-heading">探索工作台</h2></div>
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
