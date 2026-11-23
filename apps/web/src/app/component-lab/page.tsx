import { PageHeading } from "@/components/workspace/page-content";
import { ComponentPreview } from "./preview";

export const metadata = {
  title: "组件实验室",
  description: "预览 UI Lab 的设计系统。",
};

export default function ComponentLab() {
  return (
    <>
      <PageHeading title="组件实验室" description="体验共享组件及其交互状态。" />
      <ComponentPreview />
    </>
  );
}
