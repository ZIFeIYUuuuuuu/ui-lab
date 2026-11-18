import type { TimelineEffect, TimelineEffectPreset } from "./timeline-domain";

export type EffectDefinition = Readonly<{
  label: string;
  description: string;
  requiresDuration: boolean;
}>;

/**
 * The browser only sends a registered preset identifier.  FFmpeg filter
 * strings are created here on the server, so a saved TimelineRevision never
 * becomes an arbitrary command channel.
 */
export const TIMELINE_EFFECT_PRESETS: Readonly<Record<TimelineEffectPreset, EffectDefinition>> = {
  fade_in: { label: "淡入", description: "从黑场平滑进入", requiresDuration: true },
  fade_out: { label: "淡出", description: "平滑退到黑场", requiresDuration: true },
  monochrome: { label: "黑白", description: "去除颜色，保留明暗", requiresDuration: false },
  blur: { label: "柔焦", description: "轻微模糊背景细节", requiresDuration: false },
  vivid: { label: "鲜艳", description: "提升对比度与饱和度", requiresDuration: false },
  warm: { label: "暖色", description: "增加橙红色温", requiresDuration: false },
  cool: { label: "冷色", description: "增加蓝青色温", requiresDuration: false },
  sepia: { label: "复古", description: "棕褐色胶片质感", requiresDuration: false },
  vignette: { label: "暗角", description: "压暗画面边缘聚焦主体", requiresDuration: false },
  sharpen: { label: "锐化", description: "增强轮廓与细节", requiresDuration: false },
};

export function effectPresetLabel(preset: TimelineEffectPreset) {
  return TIMELINE_EFFECT_PRESETS[preset].label;
}

export function assertTimelineEffect(effect: TimelineEffect, clipDurationTicks: number) {
  if (!effect.id.trim() || !effect.clipId.trim() || !Object.hasOwn(TIMELINE_EFFECT_PRESETS, effect.preset)) throw new Error("特效预设未注册");
  if (effect.origin !== "automatic" && effect.origin !== "manual") throw new Error("特效来源无效");
  if (!Number.isSafeInteger(effect.durationTicks) || effect.durationTicks < 0) throw new Error("特效时长无效");
  const definition = TIMELINE_EFFECT_PRESETS[effect.preset];
  if (definition.requiresDuration && (effect.durationTicks <= 0 || effect.durationTicks >= clipDurationTicks)) throw new Error("淡入淡出特效时长必须小于片段时长");
  if (!definition.requiresDuration && effect.durationTicks !== 0) throw new Error("该特效不接受时长参数");
}

export function normalizeTimelineEffects(effects: readonly TimelineEffect[] | undefined, clipDurationById: ReadonlyMap<string, number>) {
  if (!effects) return undefined;
  return effects.flatMap((effect) => {
    const clipDuration = clipDurationById.get(effect.clipId);
    if (!clipDuration || !Object.hasOwn(TIMELINE_EFFECT_PRESETS, effect.preset)) return [];
    if (!TIMELINE_EFFECT_PRESETS[effect.preset].requiresDuration) return [{ ...effect, durationTicks: 0 }];
    const durationTicks = Math.min(effect.durationTicks, clipDuration - 1);
    return durationTicks > 0 ? [{ ...effect, durationTicks }] : [];
  });
}

export function compileTimelineEffectFilters(input: Readonly<{ effects: readonly TimelineEffect[] | undefined; clipId: string; clipDurationTicks: number; timeScale: number }>) {
  if (!Number.isSafeInteger(input.timeScale) || input.timeScale <= 0) throw new Error("时间线特效时间基准无效");
  const filters: string[] = [];
  for (const effect of input.effects || []) {
    if (effect.clipId !== input.clipId) continue;
    assertTimelineEffect(effect, input.clipDurationTicks);
    if (effect.preset === "fade_in") filters.push(`fade=t=in:st=0:d=${ffmpegSeconds(effect.durationTicks / input.timeScale)}`);
    else if (effect.preset === "fade_out") filters.push(`fade=t=out:st=${ffmpegSeconds((input.clipDurationTicks - effect.durationTicks) / input.timeScale)}:d=${ffmpegSeconds(effect.durationTicks / input.timeScale)}`);
    else if (effect.preset === "monochrome") filters.push("hue=s=0");
    else if (effect.preset === "blur") filters.push("gblur=sigma=6");
    else if (effect.preset === "vivid") filters.push("eq=contrast=1.08:saturation=1.35");
    else if (effect.preset === "warm") filters.push("colorbalance=rs=.08:gs=.02:bs=-.08");
    else if (effect.preset === "cool") filters.push("colorbalance=rs=-.08:gs=.02:bs=.10");
    else if (effect.preset === "sepia") filters.push("colorchannelmixer=.393:.769:.189:.349:.686:.168:.272:.534:.131");
    else if (effect.preset === "vignette") filters.push("vignette=PI/5");
    else if (effect.preset === "sharpen") filters.push("unsharp=5:5:0.7:5:5:0");
  }
  return filters;
}

function ffmpegSeconds(value: number) {
  if (!Number.isFinite(value) || value < 0) throw new Error("特效时长无效");
  return value.toFixed(6).replace(/0+$/, "").replace(/\.$/, "") || "0";
}
