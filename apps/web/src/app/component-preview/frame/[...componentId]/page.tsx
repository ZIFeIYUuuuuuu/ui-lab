import { getComponent } from "@ui-lab/component-registry";
import { notFound } from "next/navigation";
import { parseComponentId } from "../../../components/model";
import { previewDefinition, originalPreviewDefinition, publicPreviewDefinition } from "../../definitions";
import { PreviewFrameContent } from "../../frame-content";

export default async function PreviewFrame({ params, searchParams }: { params: Promise<{ componentId: string[] }>; searchParams: Promise<{ theme?: string; inline?: string }> }) {
  const id = parseComponentId((await params).componentId);
  const component = id && getComponent(id);
  const definition = component ? previewDefinition(component) : id ? (originalPreviewDefinition(id) ?? publicPreviewDefinition(id)) : undefined;
  if (!id || (id !== "ui-lab/drawer" && (!definition || definition.sourceKind === "UNAVAILABLE"))) notFound();
  const query = await searchParams;
  return <PreviewFrameContent componentId={id} theme={query.theme === "light" ? "light" : "dark"} inline={query.inline === "1"} />;
}
