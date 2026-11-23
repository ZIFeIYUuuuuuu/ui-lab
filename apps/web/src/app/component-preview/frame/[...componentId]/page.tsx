import { getComponent } from "@ui-lab/component-registry";
import { notFound } from "next/navigation";
import { parseComponentId } from "../../../components/model";
import { previewDefinition } from "../../definitions";
import { PreviewFrameContent } from "../../frame-content";

export default async function PreviewFrame({ params, searchParams }: { params: Promise<{ componentId: string[] }>; searchParams: Promise<{ theme?: string }> }) {
  const id = parseComponentId((await params).componentId);
  const component = id && getComponent(id);
  if (!component || previewDefinition(component).sourceKind === "UNAVAILABLE") notFound();
  return <PreviewFrameContent componentId={component.id} theme={(await searchParams).theme === "light" ? "light" : "dark"} />;
}
