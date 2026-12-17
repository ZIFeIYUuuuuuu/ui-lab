export const flagshipLibraries = new Map([
  ["", "全部旗舰"], ["batch-1", "本批新复刻"], ["skiper", "Skiper UI"],
  ["acet", "Aceternity Pro"], ["mplus", "Motion+"], ["hover", "Hover.dev"],
  ["craft", "Craft Lab"], ["early", "早期 AI / 旗舰产品"],
]);

export function flagshipSource(item) {
  const slug = item.id.split("/")[1];
  if (/^rep-acet(?:ernity)?-/.test(slug)) return "acet";
  if (slug.startsWith("rep-skiper-") || /^Skiper UI\b/i.test(item.source.upstreamName)) return "skiper";
  return slug.match(/^rep-(mplus|hover|craft)-/)?.[1] ?? "early";
}

// Keep batch membership stable as new replications arrive. The first rows mix
// sources and stage colors, followed by the rest of this release by category.
const batchOrder = new Map([
  "gallery/rep-skiper-film-strip",
  "hero/rep-acet-aurora-hero",
  "card/rep-craft-untitled-kpi",
  "card/rep-skiper-glass-tilt",
  "card/rep-acet-glowing-stars",
  "card/rep-skiper-folder-peek",
  "data-list/rep-mplus-reorder-queue",
  "card/rep-skiper-bento-reveal",
  "liquid-glass/rep-craft-ios-music-pill",
  "gallery/rep-skiper-deck-swipe",
  "card/rep-hover-squishy-pricing",
  "hero/rep-acet-lamp-stage",
  "badge-avatar/rep-craft-live-presence",
  "button/rep-hover-encrypt-btn",
  "button/rep-hover-spotlight-btn",
  "button/rep-hover-wet-paint",
  "button/rep-skiper-liquid-fill",
  "button/rep-skiper-magnetic-pill",
  "card/rep-acet-canvas-reveal",
  "card/rep-acet-comet-card",
  "card/rep-acet-draggable-stack",
  "card/rep-acet-evervault-card",
  "card/rep-acet-focus-cards",
  "card/rep-acet-glare-card",
  "card/rep-acet-wobble-card",
  "card/rep-craft-apple-spec-grid",
  "card/rep-craft-tailark-bento",
  "card/rep-hover-origami-flip",
  "card/rep-hover-tilt-shine",
  "card/rep-skiper-pricing-matrix",
  "command/rep-craft-vercel-cmd",
  "cursor-pointer/rep-mplus-magnetic-dock",
  "cursor-pointer/rep-mplus-smart-cursor",
  "data-list/rep-hover-kanban-burn",
  "data-list/rep-mplus-ticker-marquee",
  "dialog/rep-mplus-morph-modal",
  "drawer/rep-craft-family-vault",
  "empty-loading/rep-craft-ai-thinking",
  "gallery/rep-acet-compare-sparkle",
  "gallery/rep-acet-lens-magnifier",
  "gallery/rep-craft-arc-easel",
  "gallery/rep-skiper-curtain-gallery",
  "gallery/rep-skiper-hover-preview",
  "gallery/rep-skiper-parallax-grid",
  "generative-canvas/rep-acet-beams-collision",
  "generative-canvas/rep-acet-vortex-field",
  "gesture-physics/rep-hover-swipe-cards",
  "hero/rep-acet-hero-parallax",
  "input/rep-craft-notion-slash",
  "input/rep-craft-stripe-otp",
  "liquid-glass/rep-craft-visionos-window",
  "navigation/rep-acet-floating-navbar",
  "navigation/rep-hover-shifting-dropdown",
  "navigation/rep-hover-slide-tabs",
  "navigation/rep-skiper-liquid-nav",
  "navigation/rep-skiper-mac-shelf",
  "navigation/rep-skiper-radial-menu",
  "popover-menu/rep-craft-raycast-actions",
  "scroll-reveal/rep-acet-container-scroll",
  "scroll-reveal/rep-acet-tracing-beam",
  "scroll-reveal/rep-skiper-text-mask",
  "scroll-reveal/rep-skiper-zoom-stage",
  "select/rep-craft-linear-priority",
  "shared-transition/rep-mplus-grid-detail",
  "shared-transition/rep-mplus-tabs-layout",
  "signature-micro/rep-acet-flip-words",
  "signature-micro/rep-craft-hold-delete",
  "signature-micro/rep-mplus-animate-number",
  "signature-micro/rep-mplus-split-stagger",
  "signature-micro/rep-mplus-typewriter-caret",
  "signature-micro/rep-skiper-split-hover",
  "signature-micro/rep-skiper-status-beacon",
  "slider/rep-craft-ios-brightness",
  "slider/rep-craft-tactile-knob",
  "slider/rep-skiper-range-pill",
  "slider/rep-skiper-spring-dial",
  "tabs/rep-acet-layered-tabs",
  "toast/rep-craft-sonner-stack",
  "toggle/rep-craft-skish-toggle",
  "toolbar/rep-craft-figma-island"
].map((id, index) => [id, index]));

export const inFirstBatch = item => batchOrder.has(item.id);
export function orderFlagship(items) {
  const rank = item => batchOrder.get(item.id) ?? batchOrder.size;
  return [...items].sort((a, b) => rank(a) - rank(b));
}
