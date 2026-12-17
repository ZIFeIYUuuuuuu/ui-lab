export const flagshipLibraries = new Map([
  ["", "真实浏览器复刻"],
  ["acet", "Aceternity UI"],
  ["skiper", "Skiper UI"],
  ["rauno", "Rauno Craft"],
  ["emil", "Emil Kowalski"],
  ["motion", "Motion Examples"],
  ["hover", "Hover.dev"],
  ["all", "全部复刻（含早期）"],
]);

export const isLive = item => item.id.split("/")[1].startsWith("rep-live-");

export function flagshipSource(item) {
  return item.id.split("/")[1].match(/^rep-live-([a-z]+)-/)?.[1] ?? "early";
}

export function orderFlagship(items) {
  return [...items].sort((a, b) => Number(isLive(b)) - Number(isLive(a)));
}
