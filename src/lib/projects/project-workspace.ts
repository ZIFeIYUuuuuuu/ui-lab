export type ProjectWorkspace = "canvas" | "video-studio" | "model3d";

export const PROJECT_WORKSPACE_LABELS: Record<ProjectWorkspace, string> = {
  canvas: "画布",
  "video-studio": "剪辑",
  model3d: "3D",
};

const WORKSPACE_TYPES: Record<ProjectWorkspace, string> = {
  canvas: "canvas",
  "video-studio": "video-studio",
  model3d: "model3d",
};

export function projectTypeForWorkspace(workspace: ProjectWorkspace) {
  return WORKSPACE_TYPES[workspace];
}

export function projectWorkspaceFromType(type: string | null | undefined): ProjectWorkspace {
  const normalized = (type || "").trim().toLowerCase();
  if (!normalized || normalized === "通用") return "canvas";
  if (normalized.includes("model3d") || normalized.includes("3d")) return "model3d";
  if (normalized.includes("video-studio") || normalized.includes("剪辑") || normalized === "video") return "video-studio";
  return "canvas";
}

export function resolveProjectWorkspace(input: Readonly<{
  type?: string | null;
  counts?: Readonly<{
    autoCutRuns?: number;
    timelineRevisions?: number;
    model3dTasks?: number;
    model3dImports?: number;
    canvases?: number;
    sourceMedia?: number;
    imageAssets?: number;
    imageSourceMedia?: number;
  }> | null;
}>): ProjectWorkspace {
  const explicit = projectWorkspaceFromType(input.type);
  const type = (input.type || "").trim();
  if (type && type !== "通用") return explicit;
  if (((input.counts?.model3dTasks || 0) + (input.counts?.model3dImports || 0)) > 0) return "model3d";
  if (((input.counts?.imageAssets || 0) + (input.counts?.imageSourceMedia || 0)) > 0) return "canvas";
  if (((input.counts?.autoCutRuns || 0) + (input.counts?.timelineRevisions || 0)) > 0) return "video-studio";
  // sourceMedia is shared by canvas and editing projects; it is not a
  // workspace-specific signal and must not reclassify canvas uploads.
  return "canvas";
}

/** Strict editing list membership; never trust a cached/derived workspace label. */
export function isVideoStudioProject(input: Readonly<{
  type?: string | null;
  counts?: Readonly<{
    autoCutRuns?: number;
    timelineRevisions?: number;
    imageAssets?: number;
    imageSourceMedia?: number;
  }> | null;
}>) {
  const type = (input.type || "").trim();
  if (type && type !== "通用") return projectWorkspaceFromType(type) === "video-studio";
  if (((input.counts?.imageAssets || 0) + (input.counts?.imageSourceMedia || 0)) > 0) return false;
  return ((input.counts?.autoCutRuns || 0) + (input.counts?.timelineRevisions || 0)) > 0;
}
