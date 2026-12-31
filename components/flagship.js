export const flagshipLibraries = new Map([
  ["", "真实浏览器复刻"],
  ["tiptap", "Tiptap UI"],
  ["fullcalendar", "FullCalendar Premium"],
  ["skiper", "Skiper UI"],
  ["acet", "Aceternity UI"],
  ["hover", "Hover.dev"],
  ["rauno", "Rauno Craft"],
  ["jakub", "Jakub Krehel"],
  ["xyflow", "React Flow Pro"],
  ["emil", "Emil Kowalski"],
  ["motion", "Motion Examples"],
  ["all", "全部复刻（含早期）"],
]);

export const isLive = item => item.id.split("/")[1].startsWith("rep-live-");

export function flagshipSource(item) {
  return item.id.split("/")[1].match(/^rep-live-([a-z]+)-/)?.[1] ?? "early";
}

const premiere = new Map([
  "input/rep-live-tiptap-blocks",
  "data-list/rep-live-fullcalendar-resources",
  "gesture-physics/rep-live-xyflow-group",
  "toolbar/rep-live-xyflow-control",
  "generative-canvas/rep-live-xyflow-routes",
  "data-list/rep-live-xyflow-tree",
  "shared-transition/rep-live-jakub-teams",
  "generative-canvas/rep-live-jakub-dither",
  "data-list/rep-live-jakub-inbox",
  "slider/rep-live-jakub-radius",
  "input/rep-live-jakub-wrap",
  "shared-transition/rep-live-emil-trash",
  "signature-micro/rep-live-emil-morph",
  "signature-micro/rep-live-emil-coin",
  "slider/rep-live-rauno-graph",
  "shared-transition/rep-live-rauno-copy",
  "data-list/rep-live-rauno-schedule",
  "input/rep-live-rauno-vanish",
  "slider/rep-live-rauno-precision",
  "tabs/rep-live-rauno-flashlight",
  "tabs/rep-live-rauno-exclusion",
  "navigation/rep-live-skiper-run-tour",
  "scroll-reveal/rep-live-skiper-stroke",
  "gallery/rep-live-skiper-perspective-grid",
  "navigation/rep-live-skiper-mega-menu",
  "scroll-reveal/rep-live-skiper-red-blood",
  "scroll-reveal/rep-live-skiper-exposure",
  "scroll-reveal/rep-live-skiper-type-drum",
  "scroll-reveal/rep-live-skiper-type-grid",
  "card/rep-live-acet-wobble-card",
  "card/rep-live-acet-comet-card",
  "card/rep-live-acet-direction-hover",
  "generative-canvas/rep-live-acet-sparkles",
  "card/rep-live-hover-drag-cards",
  "button/rep-live-hover-spotlight",
  "button/rep-live-hover-draw-outline",
  "button/rep-live-hover-hamburger",
  "scroll-reveal/rep-live-skiper-perspective-type",
  "scroll-reveal/rep-live-skiper-siena",
  "scroll-reveal/rep-live-skiper-mosaic",
  "scroll-reveal/rep-live-skiper-sticky-prints",
  "gallery/rep-live-skiper-creative-carousel-002",
  "gallery/rep-live-skiper-vertical-expand",
  "scroll-reveal/rep-live-skiper-speakers",
  "card/rep-live-skiper-gradient-type",
  "card/rep-live-acet-draggable-card",
  "card/rep-live-acet-glare-card",
  "card/rep-live-acet-focus-cards",
  "generative-canvas/rep-live-acet-beams-collision",
  "gesture-physics/rep-live-hover-swipe-cards",
  "card/rep-live-hover-squishy-card",
  "navigation/rep-live-hover-clip-path-links",
  "popover-menu/rep-live-hover-shifting-dropdown",
  "gallery/rep-live-skiper-rotate-stack",
  "gallery/rep-live-skiper-clip-path-carousel",
  "generative-canvas/rep-live-acet-vortex",
  "gallery/rep-live-skiper-hover-expand",
  "gallery/rep-live-acet-lens",
  "gallery/rep-live-skiper-perspective-carousel",
  "gallery/rep-live-skiper-inverted-perspective",
  "card/rep-live-hover-tilt",
  "gallery/rep-live-skiper-expand-on-hover",
  "navigation/rep-live-hover-image-links",
  "badge-avatar/rep-live-hover-origami",
  "card/rep-live-acet-evervault",
  "gallery/rep-live-skiper-card-stack",
  "gallery/rep-live-skiper-oliver-parallax",
].map((id, index) => [id, index]));

function rank(item) {
  return premiere.get(item.id) ?? (isLive(item) ? premiere.size : premiere.size + 1);
}

export function orderFlagship(items) {
  return [...items].sort((a, b) => rank(a) - rank(b));
}
