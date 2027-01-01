import { geoDistance, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import airports from "./assets/airports.json";
import land from "./assets/land.json";
import context from "./assets/context.json";

export const initial = { longitude: 18, latitude: 23, zoom: 1 };
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const turn = (value) => (((value % 360) + 540) % 360) - 180;
export const paths = [
  ["SFO", "HND", "#4487f0"],
  ["HND", "SIN", "#4383e5"],
  ["JFK", "LHR", "#2cbd71"],
  ["CDG", "DXB", "#22b56a"],
  ["DXB", "SIN", "#ed9136"],
  ["SIN", "SYD", "#996ad9"],
].map(([from, to, color]) => {
  const points = [airports[from].coordinates, airports[to].coordinates];
  const separation = geoDistance(...points);
  const [longitude, latitude] = geoInterpolate(...points)(0.5);
  return {
    from,
    to,
    color,
    midpoint: { longitude, latitude },
    kilometers: Math.round(separation * 6371),
    line: { type: "LineString", coordinates: points },
  };
});

export function projection(view, width, height, summary) {
  const upright = width < 430 && height > width;
  const small = width < 670;
  const besidePanel = !upright && summary.bottom > height * 0.37;
  const left = besidePanel
    ? (summary.right + width) / 2
    : upright
      ? width / 2
      : Math.max(width / 2, Math.min(width * 0.65, 130 + width * 0.35));
  const top = upright ? (height + summary.bottom - 24) / 2 : height / 2;
  const sideLimit = besidePanel ? Math.max(52, (width - summary.right - 36) / 1.38) : Infinity;
  const heightLimit = upright ? Math.max(62, (height - summary.bottom - 24) * 0.7) : height * 0.57;
  const scale =
    Math.min(heightLimit, width * (upright ? 0.475 : small ? 0.35 : 0.413), sideLimit) * view.zoom;
  const globe = geoOrthographic()
    .translate([left, top])
    .scale(scale)
    .rotate([-view.longitude, -view.latitude])
    .precision(0.35);
  const draw = geoPath(globe);
  const focus = [view.longitude, view.latitude];
  const available = (point) => geoDistance(focus, point) < Math.PI / 2 - 0.03;
  const terminals = [];
  const occupied = [summary];
  function fits(box) {
    return (
      box.left > 3 &&
      box.right < width - 3 &&
      box.top > 3 &&
      box.bottom < height - 3 &&
      !occupied.some(
        (other) =>
          box.left <= other.right &&
          box.right >= other.left &&
          box.top <= other.bottom &&
          box.bottom >= other.top,
      )
    );
  }
  for (const [id, airport] of Object.entries(airports)) {
    if (!available(airport.coordinates)) continue;
    const [x, y] = globe(airport.coordinates);
    if (x < 8 || x > width - 8 || y < 8 || y > height - 8) continue;
    if (x < summary.right + 8 && y < summary.bottom + 8) continue;
    occupied.push({ left: x - 8, right: x + 8, top: y - 8, bottom: y + 8 });
    terminals.push({ id, ...airport, x, y });
  }
  for (const station of terminals) {
    for (const [horizontal, vertical] of [
      [0, -17],
      [0, 17],
      [22, 0],
      [-22, 0],
      [18, 16],
      [-18, -16],
    ]) {
      const x = station.x + horizontal,
        y = station.y + vertical;
      const label = { left: x - 11, right: x + 11, top: y - 6, bottom: y + 6 };
      if (!fits(label)) continue;
      occupied.push(label);
      station.label = { x, y };
      break;
    }
  }
  const labels = [];
  for (const [name, longitude, latitude, rank] of context.labels) {
    if (rank > Math.min(6, Math.floor(scale / 56))) continue;
    const location = [longitude, latitude];
    if (!available(location)) continue;
    const [x, y] = globe(location);
    const size = name.length * 2.65 + 5;
    const box = { left: x - size, right: x + size, top: y - 7, bottom: y + 7 };
    if (!fits(box)) continue;
    occupied.push(box);
    labels.push({ name, x, y });
  }
  return {
    left,
    top,
    scale,
    terminals,
    labels,
    land: draw(land),
    borders: draw(context.borders),
    arcs: paths.map((item) => draw(item.line)),
  };
}
