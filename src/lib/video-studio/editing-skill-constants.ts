/**
 * Browser-safe identifiers shared by the video-studio controls and the
 * server-side Skill resolver.  Keep this module free of Prisma, filesystem,
 * provider, and Node-only imports so a client component can import the Auto
 * sentinel without pulling the server resolver into the browser bundle.
 */
export const AUTO_EDITING_SKILL_ID = "auto" as const;
export const BATCH_CUT_SKILL_ID = "batch-cut" as const;
export const STUDIO_VIDEO_SKILLS = {
  generate: {
    id: "viral-video-generate",
    name: "生成爆款",
    description: "用商品图和卖点生成营销短片，可选视频类型或提供脚本。",
  },
  replica: {
    id: "viral-video-replica",
    name: "复刻爆款",
    description: "用有权使用的参考视频保留镜头结构和节奏，替换成自己的商品。",
  },
} as const;
export const SUPPORTED_EDITING_SKILL_IDS = [
  "moyag-conversational-editing", "short-drama-autocut", "table-tennis-rally",
  BATCH_CUT_SKILL_ID, STUDIO_VIDEO_SKILLS.generate.id, STUDIO_VIDEO_SKILLS.replica.id,
] as const;

export function studioVideoSkillMode(id?: string | null) {
  if (id === STUDIO_VIDEO_SKILLS.generate.id) return "generate";
  if (id === STUDIO_VIDEO_SKILLS.replica.id) return "replica";
  return null;
}

export function readStudioVideoRequest(content: string) {
  const request = content.trim().match(/^(?:(?:请|帮我|给我|我想要?|我要|我需要)\s*){0,2}(?:(?:用|做|开始)\s*)?(复刻(?:这个|这条)?爆款|爆款复刻|生成(?:一条|一个)?爆款|爆款生成)(?:短片|视频)?(?=$|[\s：:，,。！!、])[\s：:，,。！!、]*(.*)$/su);
  if (!request) return null;
  return { mode: request[1].includes("复刻") ? "replica" as const : "generate" as const, brief: request[2].trim() };
}

/** Keep the stable id unchanged; only the user-facing label changes. */
export function presentEditingSkillName(id: string | null | undefined, fallback: string): string {
  return id === "table-tennis-rally" ? "乒乓球高光剪辑模板" : fallback;
}

export function presentEditingSkillDescription(id: string | null | undefined, fallback: string): string {
  if (id === "table-tennis-rally") return "自动提取乒乓球比赛中的精彩回合并按专业赛事短视频标准剪辑。";
  return fallback;
}
