import { PageHeading } from "@/components/workspace/page-content";
import { ComponentPreview } from "./preview";

export const metadata = {
  title: "Component Lab",
  description: "Preview the UI Lab design system.",
};

export default function ComponentLab() {
  return (
    <>
      <PageHeading title="Component Lab" description="Try the shared components and their interactive states." />
      <ComponentPreview />
    </>
  );
}
