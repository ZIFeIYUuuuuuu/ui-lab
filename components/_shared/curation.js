export const SIGNATURE_IDS = Object.freeze([
  "liquid-glass/floating-dock",
  "liquid-glass/dynamic-island",
  "signature-micro/damped-tactile-dial",
  "toggle/fluid-glass-switch",
  "card/tilt-metallic-card",
  "card/spotlight-bento-card",
  "liquid-glass/cult-shader-lens-blur",
  "generative-canvas/cult-hero-liquid-metal",
  "gallery/su-shader-reveal-circle",
  "empty-loading/an-split-shutter-reveal",
  "empty-loading/an-vertical-tiles-reveal",
  "gallery/an-disclose-image-reveal",
  "gallery/su-dither-image-reveal",
  "gallery/su-aperture-blur-reveal",
  "gallery/su-chroma-blur-reveal",
  "gallery/su-prism-sweep-reveal",
  "empty-loading/su-organic-merge-loader",
  "empty-loading/su-sdf-blob-loader",
  "empty-loading/su-image-generation-panel",
  "card/mu-pixel-reveal-card",
  "gallery/cult-video-poster-player",
  "signature-micro/mu-video-text-mask",
  "dialog/su-video-modal-trigger",
  "slider/trim-timeline-scrubber",
  "gallery/cult-loading-carousel",
  "gallery/su-progressive-edge-blur",
  "gallery/su-video-ambient-glow",
  "signature-micro/vae-persona-orb",
  "generative-canvas/cult-ai-blob-warp",
  "signature-micro/mu-dia-text-reveal",
  "signature-micro/su-focus-blur-resolve",
  "signature-micro/su-mask-reveal-up",
  "signature-micro/su-per-word-crossfade",
  "empty-loading/cult-fluid-ai-workloads",
  "empty-loading/su-ai-context-meter",
  "dialog/su-ai-tool-approval",
  "empty-loading/an-code-skeleton",
  "empty-loading/su-page-preloader",
  "gallery/zoom-lens-product-viewer",
  "gallery/su-orbital-image-wheel",
  "cursor-pointer/su-cursor-image-trail",
  "scroll-reveal/su-scroll-image-reveal",
  "signature-micro/mu-kinetic-text-load",
  "navigation/editorial-sticky-toc",
  "tooltip/editorial-glossary-card"
]);

const ranks = new Map(SIGNATURE_IDS.map((id, index) => [id, index]));

export const isSignature = id => ranks.has(id);
export const signatureRank = id => ranks.get(id) ?? Infinity;

export function sortByCuratedOrder(items) {
  return [...items].sort((a, b) => signatureRank(a.id) - signatureRank(b.id));
}
