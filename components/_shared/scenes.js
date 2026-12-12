// Shared by the standalone gallery and the Studio catalog. IDs match the
// manifest schema. Keep the existing Chinese labels in Studio and shared URLs.
const rules = [
  {
    id: "ai-image", label: "AI 生图",
    slug: /^su-(?:image-generation-panel$|shader-reveal-)/u,
    title: /nano-banana|ai-(?:aspect-ratio|result-prompt|reference-image|image-|quad-image|inpaint)|生图|垫图|重绘|画幅|超分/iu,
  },
  {
    id: "ai-video", label: "AI 生视频",
    slug: /^(?:su-video-|cult-hover-video-player$)/u,
    title: /video|filmstrip|camera-orbit|subtitle|timeline-scrubber|media-volume-scrub|mini-pip-player|视频|首尾帧|运镜|胶片|字幕|媒体进度/iu,
  },
  {
    id: "ai-chat", label: "AI 对话与 Agent",
    slug: /^(?:vae-|pk-|cult-(?:ai|agent|fluid)-|su-ai-)/u,
    title: /gemini|artifact|ai-(?:citation|search-sources|thinking|tool|context|branch|orb|sparkle)|model-selector|regenerate-stream|dual-model|stream-typing|chat-pill|pulse-dot-thinking|send-stop-morph|live-tps|typing-indicator|attachment-parse|思考|工具调用|流式|模型选择|引用/iu,
  },
  {
    id: "indie-landing", label: "品牌独立站",
    slug: /^(?:indie-spec-pricing-switcher|cult-hero-liquid-metal|cult-shader-lens-blur|su-scroll-image-reveal)$/u,
    title: /^(?:hero|scroll-reveal)\/|bento|logo-marquee|scroll-shrink-glass-header|tilt-metallic-card|product-(?:viewer|card)|跑马灯|金属卡|液态玻璃/iu,
  },
  {
    id: "editorial", label: "科普与阅读",
    slug: /^editorial-reading-progress$/u,
    title: /sticky-toc|glossary|footnote|step-diagram|reading-time|article-chapter|concept-compare|text-selection-annotate|术语|脚注|步骤图解|阅读时间|章节进度|概念对照/iu,
  },
  { id: "micro", label: "通用微交互" },
];

export const sceneLabels = rules.map(rule => rule.label);

export function sceneLabel(value) {
  return rules.find(rule => rule.id === value || rule.label === value)?.label;
}

export function componentScenes(item) {
  const declared = [item.scene, ...(Array.isArray(item.scenes) ? item.scenes : [])];
  const labels = [...new Set(declared.map(sceneLabel).filter(Boolean))];
  if (labels.length) return labels;

  // Prefer a known slug to a keyword. Upstream names and descriptions may
  // mention unrelated tasks, so only search the ID and display name.
  const slug = item.id.split("/").at(-1);
  const title = item.id + " " + item.zhName;
  const match = rules.find(rule => rule.slug?.test(slug)) ?? rules.find(rule => rule.title?.test(title));
  return [match?.label ?? sceneLabel("micro")];
}
