import { PageHeading } from "@/components/workspace/page-content";
import { ProjectWorkspace } from "./workspace";

export const metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <>
      <PageHeading title="Projects" description="Inspect the routes, components, and design tokens in a local frontend project." />
      <ProjectWorkspace />
    </>
  );
}
