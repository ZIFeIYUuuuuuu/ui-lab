export const SOURCE_MEDIA_UPLOAD_SURFACES = {
  generic: "generic",
  canvas: "canvas",
  videoStudio: "video_studio",
} as const;

export type SourceMediaUploadSurface =
  (typeof SOURCE_MEDIA_UPLOAD_SURFACES)[keyof typeof SOURCE_MEDIA_UPLOAD_SURFACES];

export const SOURCE_MEDIA_UPLOAD_ORIGINS = {
  canvas: "canvas_upload",
  videoStudio: "video_studio_upload",
  videoStudioCanvasCopy: "video_studio_canvas_copy",
  videoStudioCanvasDismissed: "video_studio_canvas_dismissed",
} as const;

export function isSourceMediaUploadSurface(value: unknown): value is SourceMediaUploadSurface {
  return value === SOURCE_MEDIA_UPLOAD_SURFACES.generic
    || value === SOURCE_MEDIA_UPLOAD_SURFACES.canvas
    || value === SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio;
}

export function sourceMediaUploadOrigin(surface: SourceMediaUploadSurface | undefined): string {
  if (surface === SOURCE_MEDIA_UPLOAD_SURFACES.canvas) return SOURCE_MEDIA_UPLOAD_ORIGINS.canvas;
  if (surface === SOURCE_MEDIA_UPLOAD_SURFACES.videoStudio) return SOURCE_MEDIA_UPLOAD_ORIGINS.videoStudio;
  return "upload";
}

export function belongsToVideoStudioVideoLibrary(input: {
  sourceOrigin: string;
  recordedOrigins: readonly string[];
  sourceMediaId: string;
  canvasSourceMediaIds: ReadonlySet<string>;
}): boolean {
  const origins = new Set(input.recordedOrigins);
  if (origins.has(SOURCE_MEDIA_UPLOAD_ORIGINS.videoStudioCanvasDismissed)) return false;
  if (origins.has(SOURCE_MEDIA_UPLOAD_ORIGINS.videoStudio)) return true;
  if (origins.has(SOURCE_MEDIA_UPLOAD_ORIGINS.videoStudioCanvasCopy)) return true;
  // Project type is immutable. A generated/rendered SourceMedia in a clip-center
  // project is either an imported copy or a clip-center output, so it is a material.
  if (input.sourceOrigin === "video_task"
    || input.sourceOrigin === "render_job"
    || input.sourceOrigin === "auto_video_variant") return true;
  if (origins.has(SOURCE_MEDIA_UPLOAD_ORIGINS.canvas)) return false;
  // Legacy uploads had no surface ledger. Treat only uploads that are not
  // currently owned by an infinite-canvas node as clip-center uploads.
  return input.sourceOrigin === "upload" && !input.canvasSourceMediaIds.has(input.sourceMediaId);
}
