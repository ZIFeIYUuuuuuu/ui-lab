export const flagshipLibraries = new Map([
  ["", "真实浏览器复刻"],
  ["skiper", "Skiper UI"],
  ["acet", "Aceternity UI"],
  ["hover", "Hover.dev"],
  ["rauno", "Rauno Craft"],
  ["emil", "Emil Kowalski"],
  ["motion", "Motion Examples"],
  ["all", "全部复刻（含早期）"],
]);

export const isLive = item => item.id.split("/")[1].startsWith("rep-live-");

export function flagshipSource(item) {
  return item.id.split("/")[1].match(/^rep-live-([a-z]+)-/)?.[1] ?? "early";
}

// Lead with Round 2, retaining registry order within the older collections.
const premiere = new Map([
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
