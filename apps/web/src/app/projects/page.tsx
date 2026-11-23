import { PageHeading } from "@/components/workspace/page-content";
import { ProjectWorkspace } from "./workspace";

export const metadata = { title: "项目" };

export default function ProjectsPage() {
  return (
    <>
      <PageHeading title="项目" description="查看本地前端项目的路由、组件和设计令牌。" />
      <ProjectWorkspace />
    </>
  );
}
