import {
  DEFAULT_SUBTITLE_TEMPLATE_ID,
  SUBTITLE_CATALOG_VERSION,
  type SubtitleStyle,
  type SubtitleTemplate,
} from "./contracts";

const CLEAN_STYLE: SubtitleStyle = {
  fontFamily: "Noto Sans SC",
  fontSize: 56,
  fontWeight: "700",
  textColor: "#FFFFFF",
  highlightColor: "#FACC15",
  position: "bottom-safe",
  animation: "fade-in",
  enterDurationMs: 160,
  exitDurationMs: 120,
  opacity: 1,
  lineHeight: 1.2,
  letterSpacing: 0,
  maxLines: 2,
  emphasis: "none",
  strokeColor: "#111827",
  strokeWidth: 4,
  shadowColor: "#000000",
  shadowBlur: 8,
  shadowOffsetX: 0,
  shadowOffsetY: 4,
  shadowOpacity: 0.65,
};

const BOLD_HOOK_STYLE: SubtitleStyle = {
  ...CLEAN_STYLE,
  fontSize: 64,
  fontWeight: "900",
  highlightColor: "#EF4444",
  animation: "pop",
  enterDurationMs: 120,
  exitDurationMs: 100,
  emphasis: "keyword-pop",
  strokeColor: "#FFFFFF",
  strokeWidth: 5,
  shadowBlur: 4,
  shadowOffsetY: 5,
};

const KEYWORD_POP_STYLE: SubtitleStyle = {
  ...CLEAN_STYLE,
  fontSize: 60,
  fontWeight: "800",
  textColor: "#F8FAFC",
  highlightColor: "#22D3EE",
  animation: "keyword-pop",
  enterDurationMs: 100,
  exitDurationMs: 100,
  emphasis: "karaoke",
  strokeColor: "#0F172A",
  strokeWidth: 3,
  shadowBlur: 12,
  shadowOffsetY: 2,
};

export const SUBTITLE_TEMPLATES: readonly SubtitleTemplate[] = [
  {
    id: "clean-impact-v1",
    version: "1.0.0",
    name: "Clean Impact",
    description: "Readable white subtitles with a restrained outline for interviews and vlog footage.",
    supportedAspectRatios: ["9:16", "16:9", "1:1"],
    tags: ["clean", "readable", "vlog"],
    defaultStyle: CLEAN_STYLE,
  },
  {
    id: "bold-hook-v1",
    version: "1.0.0",
    name: "Bold Hook",
    description: "Heavy type and keyword emphasis for short-form openings and high-retention beats.",
    supportedAspectRatios: ["9:16", "16:9", "1:1"],
    tags: ["bold", "hook", "keyword"],
    defaultStyle: BOLD_HOOK_STYLE,
  },
  {
    id: "keyword-pop-v1",
    version: "1.0.0",
    name: "Keyword Pop",
    description: "A compact cyan highlight treatment for selected words without free-form CSS.",
    supportedAspectRatios: ["9:16", "16:9", "1:1"],
    tags: ["highlight", "kinetic", "emphasis"],
    defaultStyle: KEYWORD_POP_STYLE,
  },
];

export const SUBTITLE_CATALOG = Object.freeze({
  version: SUBTITLE_CATALOG_VERSION,
  templates: SUBTITLE_TEMPLATES,
});

function cloneTemplate(template: SubtitleTemplate): SubtitleTemplate {
  return {
    ...template,
    supportedAspectRatios: [...template.supportedAspectRatios],
    tags: [...template.tags],
    defaultStyle: { ...template.defaultStyle },
  };
}

export function listSubtitleTemplates(): readonly SubtitleTemplate[] {
  return SUBTITLE_TEMPLATES.map(cloneTemplate);
}

export function getSubtitleTemplate(templateId: string): SubtitleTemplate | undefined {
  const template = SUBTITLE_TEMPLATES.find((candidate) => candidate.id === templateId);
  return template ? cloneTemplate(template) : undefined;
}

export function getDefaultSubtitleTemplate(): SubtitleTemplate {
  const template = getSubtitleTemplate(DEFAULT_SUBTITLE_TEMPLATE_ID);
  if (!template) throw new Error("Default subtitle template is not registered");
  return template;
}
