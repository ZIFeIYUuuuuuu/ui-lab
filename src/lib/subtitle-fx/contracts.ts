export const SUBTITLE_FX_VERSION = "subtitle-fx-v1";
export const SUBTITLE_CATALOG_VERSION = "subtitle-catalog-v1";
export const DEFAULT_SUBTITLE_TEMPLATE_ID = "clean-impact-v1";

export type CanvasAspectRatio = "9:16" | "16:9" | "1:1";
export type SubtitlePosition = "top-safe" | "center-safe" | "bottom-safe";
export type SubtitleAnimation = "none" | "fade-in" | "pop" | "slide-up" | "keyword-pop";
export type SubtitleEmphasis = "none" | "keyword-pop" | "karaoke";
export type SubtitleFontWeight = "400" | "500" | "600" | "700" | "800" | "900";
export type SubtitleCreatedBy = "user" | "model" | "system";

export type SubtitleRect = Readonly<{
  x: number;
  y: number;
  width: number;
  height: number;
}>;

export type SubtitleSafeArea = Readonly<SubtitleRect & {
  aspectRatio: CanvasAspectRatio;
  topInset: number;
  rightInset: number;
  bottomInset: number;
  leftInset: number;
  reservedRegions: readonly SubtitleRect[];
}>;

export type SubtitleStyle = Readonly<{
  fontFamily: string;
  fontSize: number;
  fontWeight: SubtitleFontWeight;
  textColor: string;
  highlightColor: string;
  position: SubtitlePosition;
  animation: SubtitleAnimation;
  enterDurationMs: number;
  exitDurationMs: number;
  opacity: number;
  lineHeight: number;
  letterSpacing: number;
  maxLines: number;
  emphasis: SubtitleEmphasis;
  strokeColor: string;
  strokeWidth: number;
  shadowColor: string;
  shadowBlur: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowOpacity: number;
}>;

export type SubtitleStyleOverrides = Partial<SubtitleStyle>;

export type SubtitleTemplate = Readonly<{
  id: string;
  version: string;
  name: string;
  description: string;
  supportedAspectRatios: readonly CanvasAspectRatio[];
  tags: readonly string[];
  defaultStyle: SubtitleStyle;
}>;

export type SubtitleDecision = Readonly<{
  origin: SubtitleCreatedBy;
  reason: string;
  usedFallback: boolean;
}>;

export type SubtitleLayout = Readonly<{
  lines: readonly string[];
  lineBoxes: readonly SubtitleRect[];
  boundingBox: SubtitleRect;
  measuredWidth: number;
  measuredHeight: number;
  lineHeightPx: number;
  withinSafeArea: true;
}>;

export type SubtitleCueInput = Readonly<{
  cueId: string;
  segmentId?: string;
  text: string;
  startPts: string;
  endPts: string;
  templateId?: string;
  styleOverrides?: SubtitleStyleOverrides;
}>;

export type SubtitleCue = Readonly<SubtitleCueInput & {
  segmentId: string;
  sourceClipIds: readonly string[];
  layout: SubtitleLayout;
}>;

export type SubtitleRenderCommand = Readonly<{
  commandId: string;
  cueId: string;
  trackId: string;
  startPts: string;
  endPts: string;
  text: string;
  layout: SubtitleLayout;
  style: SubtitleStyle;
  emphasis: SubtitleEmphasis;
}>;

export type SubtitleCueRejection = Readonly<{
  cueId: string;
  reason:
    | "empty-text"
    | "duplicate-cue-id"
    | "invalid-time-range"
    | "invalid-cue-id"
    | "no-timeline-clip"
    | "overlapping-cue"
    | "text-too-long"
    | "too-many-lines"
    | "line-too-wide"
    | "outside-safe-area"
    | "reserved-region-overlap";
}>;

export type SubtitleSelection = Readonly<{
  templateId: string;
  styleOverrides: SubtitleStyleOverrides;
  cueIds: readonly string[];
  reason: string;
  createdBy: SubtitleCreatedBy;
  usedFallback: boolean;
  provenance: readonly string[];
}>;

export type SubtitlePlan = Readonly<{
  planType: "subtitle";
  projectId: string;
  timelineRevisionId: string;
  templateId: string;
  version: string;
  cues: readonly SubtitleCue[];
  rejectedCues: readonly SubtitleCueRejection[];
  renderCommands: readonly SubtitleRenderCommand[];
  style: SubtitleStyle;
  canvasWidth: number;
  canvasHeight: number;
  safeArea: SubtitleSafeArea;
  trackId: string;
  decision: SubtitleDecision;
  provenance: readonly string[];
  createdBy: SubtitleCreatedBy;
  status: "ready" | "blocked";
  warnings: readonly string[];
  deterministicHash: string;
}>;

export type SubtitleFxTimelineInput = Readonly<{
  projectId: string;
  timelineRevisionId: string;
  videoWidth: number;
  videoHeight: number;
  clips: readonly Readonly<{
    clipId: string;
    trackId: string;
    startPts: string;
    endPts: string;
  }>[];
  transcriptSegments: readonly Readonly<{
    segmentId: string;
    text: string;
    startPts: string;
    endPts: string;
  }>[];
}>;

export type SubtitlePlanInput = Readonly<{
  timeline: SubtitleFxTimelineInput;
  templateId?: string;
  styleOverrides?: unknown;
  selection?: SubtitleSelection;
  cues?: readonly SubtitleCueInput[];
  trackId?: string;
  safeArea?: SubtitleSafeArea;
  reservedRegions?: readonly SubtitleRect[];
  provenance?: readonly string[];
}>;

export type SubtitleModelCueContext = Readonly<{
  cueId: string;
  text: string;
  startPts: string;
  endPts: string;
}>;

export type SubtitleModelContext = Readonly<{
  cues?: readonly SubtitleModelCueContext[];
  canvasWidth?: number;
  canvasHeight?: number;
  aspectRatio?: CanvasAspectRatio;
  scriptSummary?: string;
  beatId?: string;
  beatSummary?: string;
  tags?: readonly string[];
}>;

export type SubtitleModelSelectionInput = Readonly<{
  cueIds: readonly string[];
  availableTemplateIds?: readonly string[];
  credentialsAvailable?: boolean;
  context?: SubtitleModelContext;
}>;

export type SubtitleModelRequest = Readonly<{
  cueIds: readonly string[];
  context?: SubtitleModelContext;
  availableTemplates: readonly Readonly<{
    id: string;
    version: string;
    name: string;
    description: string;
    tags: readonly string[];
  }>[];
}>;

export type SubtitleModelProvider = (request: SubtitleModelRequest, signal?: AbortSignal) => Promise<unknown>;

export type SubtitleValidationResult = Readonly<{
  valid: boolean;
  errors: readonly string[];
}>;

export type SubtitleFxRenderPlan = Readonly<{
  projectId: string;
  subtitlePlan: SubtitlePlan;
  transitionPlan: import("../transition-engine/contracts").TransitionPlan;
  timelineRevisionId: string;
  rendererVersion: string;
  provenance: readonly string[];
}>;

export const APPROVED_SUBTITLE_FONTS = [
  "Arial",
  "Inter",
  "Noto Sans SC",
  "sans-serif",
] as const;

export const SUBTITLE_STYLE_KEYS = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "textColor",
  "highlightColor",
  "position",
  "animation",
  "enterDurationMs",
  "exitDurationMs",
  "opacity",
  "lineHeight",
  "letterSpacing",
  "maxLines",
  "emphasis",
  "strokeColor",
  "strokeWidth",
  "shadowColor",
  "shadowBlur",
  "shadowOffsetX",
  "shadowOffsetY",
  "shadowOpacity",
] as const;

export const MAX_SUBTITLE_TEXT_LENGTH = 500;

export function stableJson(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number") return Number.isFinite(value) ? JSON.stringify(value) : "null";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "bigint") return JSON.stringify(value.toString());
  if (typeof value === "undefined") return "null";
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`).join(",")}}`;
  }
  return JSON.stringify(String(value));
}

function hash32(value: string, seed: number): number {
  let hash = seed >>> 0;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function deterministicHash(value: unknown): string {
  const json = stableJson(value);
  return `fx-${hash32(json, 2166136261).toString(16).padStart(8, "0")}${hash32(json, 3735928559).toString(16).padStart(8, "0")}`;
}

export function parsePts(value: string): bigint | null {
  if (typeof value !== "string" || !/^\d+$/.test(value.trim())) return null;
  try {
    return BigInt(value.trim());
  } catch {
    return null;
  }
}

export function formatPts(value: bigint): string {
  return value.toString(10);
}

export function isSubtitleColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(value);
}

export function validateSubtitleStyle(style: SubtitleStyle): string[] {
  const errors: string[] = [];
  if (!APPROVED_SUBTITLE_FONTS.includes(style.fontFamily as (typeof APPROVED_SUBTITLE_FONTS)[number])) errors.push("fontFamily is not registered");
  if (!Number.isFinite(style.fontSize) || style.fontSize < 12 || style.fontSize > 180) errors.push("fontSize is outside 12..180");
  if (!(Object.values(["400", "500", "600", "700", "800", "900"]) as string[]).includes(style.fontWeight)) errors.push("fontWeight is invalid");
  if (!isSubtitleColor(style.textColor) || !isSubtitleColor(style.highlightColor)) errors.push("text colors must be registered hex colors");
  if (!["top-safe", "center-safe", "bottom-safe"].includes(style.position)) errors.push("position is invalid");
  if (!["none", "fade-in", "pop", "slide-up", "keyword-pop"].includes(style.animation)) errors.push("animation is invalid");
  if (!Number.isFinite(style.enterDurationMs) || style.enterDurationMs < 0 || style.enterDurationMs > 2_000) errors.push("enterDurationMs is outside 0..2000");
  if (!Number.isFinite(style.exitDurationMs) || style.exitDurationMs < 0 || style.exitDurationMs > 2_000) errors.push("exitDurationMs is outside 0..2000");
  if (!Number.isFinite(style.opacity) || style.opacity < 0 || style.opacity > 1) errors.push("opacity is outside 0..1");
  if (!Number.isFinite(style.lineHeight) || style.lineHeight < 1 || style.lineHeight > 2) errors.push("lineHeight is outside 1..2");
  if (!Number.isFinite(style.letterSpacing) || style.letterSpacing < -4 || style.letterSpacing > 12) errors.push("letterSpacing is outside -4..12");
  if (!Number.isInteger(style.maxLines) || style.maxLines < 1 || style.maxLines > 4) errors.push("maxLines is outside 1..4");
  if (!["none", "keyword-pop", "karaoke"].includes(style.emphasis)) errors.push("emphasis is invalid");
  if (!isSubtitleColor(style.strokeColor) || !isSubtitleColor(style.shadowColor)) errors.push("stroke and shadow colors must be registered hex colors");
  if (!Number.isFinite(style.strokeWidth) || style.strokeWidth < 0 || style.strokeWidth > 16) errors.push("strokeWidth is outside 0..16");
  if (!Number.isFinite(style.shadowBlur) || style.shadowBlur < 0 || style.shadowBlur > 32) errors.push("shadowBlur is outside 0..32");
  if (!Number.isFinite(style.shadowOffsetX) || style.shadowOffsetX < -32 || style.shadowOffsetX > 32) errors.push("shadowOffsetX is outside -32..32");
  if (!Number.isFinite(style.shadowOffsetY) || style.shadowOffsetY < -32 || style.shadowOffsetY > 32) errors.push("shadowOffsetY is outside -32..32");
  if (!Number.isFinite(style.shadowOpacity) || style.shadowOpacity < 0 || style.shadowOpacity > 1) errors.push("shadowOpacity is outside 0..1");
  return errors;
}

export function validateStyleOverrides(value: unknown): string[] {
  if (value === undefined) return [];
  if (!value || typeof value !== "object" || Array.isArray(value)) return ["styleOverrides must be an object"];
  const record = value as Record<string, unknown>;
  const errors = Object.keys(record)
    .filter((key) => !(SUBTITLE_STYLE_KEYS as readonly string[]).includes(key))
    .map((key) => `styleOverrides.${key} is not allowed`);
  if (typeof record.fontFamily !== "undefined" && !APPROVED_SUBTITLE_FONTS.includes(record.fontFamily as (typeof APPROVED_SUBTITLE_FONTS)[number])) errors.push("styleOverrides.fontFamily is not registered");
  if (typeof record.fontSize !== "undefined" && (!Number.isFinite(record.fontSize) || (record.fontSize as number) < 12 || (record.fontSize as number) > 180)) errors.push("styleOverrides.fontSize is invalid");
  if (typeof record.fontWeight !== "undefined" && !(Object.values(["400", "500", "600", "700", "800", "900"]) as unknown[]).includes(record.fontWeight)) errors.push("styleOverrides.fontWeight is invalid");
  if (typeof record.textColor !== "undefined" && !isSubtitleColor(record.textColor)) errors.push("styleOverrides.textColor is invalid");
  if (typeof record.highlightColor !== "undefined" && !isSubtitleColor(record.highlightColor)) errors.push("styleOverrides.highlightColor is invalid");
  if (typeof record.position !== "undefined" && !["top-safe", "center-safe", "bottom-safe"].includes(record.position as string)) errors.push("styleOverrides.position is invalid");
  if (typeof record.animation !== "undefined" && !["none", "fade-in", "pop", "slide-up", "keyword-pop"].includes(record.animation as string)) errors.push("styleOverrides.animation is invalid");
  if (typeof record.enterDurationMs !== "undefined" && (!Number.isFinite(record.enterDurationMs) || (record.enterDurationMs as number) < 0 || (record.enterDurationMs as number) > 2_000)) errors.push("styleOverrides.enterDurationMs is invalid");
  if (typeof record.exitDurationMs !== "undefined" && (!Number.isFinite(record.exitDurationMs) || (record.exitDurationMs as number) < 0 || (record.exitDurationMs as number) > 2_000)) errors.push("styleOverrides.exitDurationMs is invalid");
  if (typeof record.emphasis !== "undefined" && !["none", "keyword-pop", "karaoke"].includes(record.emphasis as string)) errors.push("styleOverrides.emphasis is invalid");
  if (typeof record.opacity !== "undefined" && (!Number.isFinite(record.opacity) || (record.opacity as number) < 0 || (record.opacity as number) > 1)) errors.push("styleOverrides.opacity is invalid");
  if (typeof record.lineHeight !== "undefined" && (!Number.isFinite(record.lineHeight) || (record.lineHeight as number) < 1 || (record.lineHeight as number) > 2)) errors.push("styleOverrides.lineHeight is invalid");
  if (typeof record.letterSpacing !== "undefined" && (!Number.isFinite(record.letterSpacing) || (record.letterSpacing as number) < -4 || (record.letterSpacing as number) > 12)) errors.push("styleOverrides.letterSpacing is invalid");
  if (typeof record.maxLines !== "undefined" && (!Number.isInteger(record.maxLines) || (record.maxLines as number) < 1 || (record.maxLines as number) > 4)) errors.push("styleOverrides.maxLines is invalid");
  for (const key of ["strokeColor", "shadowColor"]) if (typeof record[key] !== "undefined" && !isSubtitleColor(record[key])) errors.push(`styleOverrides.${key} is invalid`);
  if (typeof record.strokeWidth !== "undefined" && (!Number.isFinite(record.strokeWidth) || (record.strokeWidth as number) < 0 || (record.strokeWidth as number) > 16)) errors.push("styleOverrides.strokeWidth is invalid");
  if (typeof record.shadowBlur !== "undefined" && (!Number.isFinite(record.shadowBlur) || (record.shadowBlur as number) < 0 || (record.shadowBlur as number) > 32)) errors.push("styleOverrides.shadowBlur is invalid");
  if (typeof record.shadowOffsetX !== "undefined" && (!Number.isFinite(record.shadowOffsetX) || (record.shadowOffsetX as number) < -32 || (record.shadowOffsetX as number) > 32)) errors.push("styleOverrides.shadowOffsetX is invalid");
  if (typeof record.shadowOffsetY !== "undefined" && (!Number.isFinite(record.shadowOffsetY) || (record.shadowOffsetY as number) < -32 || (record.shadowOffsetY as number) > 32)) errors.push("styleOverrides.shadowOffsetY is invalid");
  if (typeof record.shadowOpacity !== "undefined" && (!Number.isFinite(record.shadowOpacity) || (record.shadowOpacity as number) < 0 || (record.shadowOpacity as number) > 1)) errors.push("styleOverrides.shadowOpacity is invalid");
  return errors;
}
