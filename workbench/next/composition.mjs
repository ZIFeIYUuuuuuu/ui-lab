// A style belongs to a real DOM slot. Versions store the complete composition,
// so browsing, re-opening and publishing never need a second model response.
import { groups } from "../sdk/interaction-registry.js";
import { playbackMotion } from "./motion-source.mjs";
import { createMap } from "svg-dotted-map";
import { readFileSync } from "node:fs";
import path from "node:path";

const safeSelector =
  /^(?:body|#[a-zA-Z_][\w-]*|[a-z][\w-]*(?:\.[a-zA-Z_][\w-]*)?)(?: > [a-z][\w-]*(?::nth-of-type\([1-9]\d*\))?)*$/;
const roles = new Set(
  "page panel form login fields field heading brand methods button submit link image list nav text section header footer toolbar".split(
    " ",
  ),
);
export function targetOf(raw) {
  if (
    !roles.has(raw?.role) ||
    typeof raw.selector !== "string" ||
    !safeSelector.test(raw.selector) ||
    raw.selector.length > 320 ||
    raw.parts?.self !== raw.selector
  )
    throw Error("请在预览里重新选取目标");
  const parts = {};
  for (const [k, s] of Object.entries(raw.parts)) {
    if (
      !/^[a-z][a-z0-9]{0,24}$/i.test(k) ||
      typeof s !== "string" ||
      !safeSelector.test(s) ||
      s.length > 320
    )
      throw Error("部件位置已失效");
    parts[k] = s;
  }
  const keys = (a) =>
    Array.isArray(a)
      ? a
          .slice(0, 100)
          .filter((i) => typeof i === "string" && safeSelector.test(i))
      : [];
  return {
    motionSlot: Object.hasOwn(parts, raw.motionSlot)
      ? raw.motionSlot
      : undefined,
    groupKind:
      Object.hasOwn(groups, raw.groupKind) &&
      groups[raw.groupKind].role === raw.role
        ? raw.groupKind
        : undefined,
    structure: raw.structure,
    stamp: raw.stamp,
    selector: raw.selector,
    role: raw.role,
    tag: raw.tag,
    label: String(raw.label || "选区").slice(0, 36),
    parts,
    inside: keys(raw.inside),
    ancestors: keys(raw.ancestors),
    visual: raw.visual,
    controls: raw.controls,
    auth: !!raw.auth,
    stepReady: !!(
      raw.auth &&
      raw.stepReady &&
      parts.field1 &&
      parts.field2 &&
      parts.form &&
      parts.submit
    ),
  };
}
export function category(k) {
  if (k === "--uil-interaction") return "motion";
  if (
    /^(color|background|border-.*color|border-color|outline-color|fill|stroke|accent-color|text-shadow|box-shadow)/.test(
      k,
    )
  )
    return "color";
  if (/^(font|letter-|line-height|text-|word-|white-space)/.test(k))
    return "type";
  if (/^(object|aspect-ratio)/.test(k)) return "crop";
  if (/^(transition|animation|transform|scale|translate|rotate)/.test(k))
    return "motion";
  if (/radius/.test(k)) return "radius";
  return "layout";
}
function parse(text) {
  const pairs = text
    .split(";")
    .filter((t) => t.trim())
    .map((t) => {
      const pos = t.indexOf(":");
      if (pos < 1) throw Error("样式声明不完整");
      return [t.slice(0, pos).trim(), t.slice(pos + 1).trim()];
    });
  return Object.fromEntries(pairs);
}
export function draft(t, name, reason, refs = [], knowledge = []) {
  const v = { name, reason, rules: [], refs, knowledge };
  function add(slot, css, tail = "", media = "") {
    if (!t.parts[slot] || !css) return;
    const selector = t.parts[slot];
    const owner = /^(box|label|input)\d+$/.test(slot)
      ? t.parts["field" + slot.slice(-1)]
      : slot === "subtitle" || slot === "title"
        ? t.parts.intro
        : slot === "caption"
          ? t.parts.header
          : null;
    v.rules.push({
      slot,
      selector,
      owner: owner || selector,
      style: typeof css === "string" ? parse(css) : css,
      media,
      tail,
    });
  }
  return { v, add };
}
const keysOf = (t) =>
  new Set([t.selector, ...Object.values(t.parts || {}), ...(t.inside || [])]);
const inScope = (r, keys) => keys.has(r.selector) || keys.has(r.owner);
export function compose(parent, t, d, options = {}) {
  const { amount = 80, locks = [], regions = [], patch = false } = options;
  const frozen = new Set(regions.flatMap((r) => [...keysOf(r)]));
  const locked = new Set(locks);
  const scope = keysOf(t);
  if (!amount)
    return {
      ...d,
      rules: parent?.rules || [],
      name: "保留当前版",
      reason: "幅度为零，完整沿用起点。",
      refs: [],
      knowledge: [],
    };
  if (frozen.has(t.selector)) throw Error("这个部件已锁定，请先解除部件锁");
  const forbidden = (k) =>
    locked.has(category(k)) ||
    (locked.has("layout") &&
      [
        "display",
        "order",
        "flex",
        "grid",
        "transform",
        "translate",
        "scale",
      ].includes(k)) ||
    (locked.has("color") &&
      /border|outline/.test(k) &&
      !k.includes("radius")) ||
    (locked.has("crop") && /^(width|height|min-|max-)/.test(k));
  const keep = (r, fn) => ({
    ...r,
    style: Object.fromEntries(Object.entries(r.style).filter(([k]) => fn(k))),
  });
  // A child's outer placement belongs to the parent composition, not its skin.
  const outer = (r, k) =>
    r.selector === t.selector &&
    !r.tail &&
    /^(margin|grid-column|grid-row|grid-area|align-self|justify-self|place-self|order|flex-basis|flex-grow|flex-shrink)/.test(
      k,
    );
  const retained = (parent?.rules || []).map((r) => {
    if (!inScope(r, scope) || inScope(r, frozen) || patch || amount < 34)
      return r;
    return keep(r, (k) => forbidden(k) || outer(r, k));
  });
  const incoming = d.rules
    .filter((r) => !inScope(r, frozen))
    .map((r) => keep(r, (k) => !forbidden(k) && (!d.from || !outer(r, k))));
  const hasProps = (r) => Object.keys(r.style).length > 0;
  if (!incoming.some(hasProps))
    throw Error("本轮没有可改的属性，请更换范围或解锁");
  // Preserve the last occurrence of each property without growing style sheets on every redraw.
  const used = new Set(),
    rules = [];
  for (const r of [...retained, ...incoming].reverse()) {
    const row = keep(r, (k) => {
      const key = [r.selector, r.tail, r.media, k].join("|");
      if (used.has(key)) return false;
      used.add(key);
      return true;
    });
    if (hasProps(row)) rules.unshift(row);
  }
  return { ...d, rules };
}
export function combine(base, from, target, opts) {
  const keys = keysOf(target);
  const rules = from.rules.filter((r) => inScope(r, keys));
  if (!rules.length) throw Error("这版没有为该部件单独生成样式。");
  return compose(
    base,
    target,
    {
      from: from.id,
      name: "合入 · " + target.label,
      reason: "取自「" + from.name + "」，其余范围沿用起点。",
      refs: from.refs,
      knowledge: from.knowledge,
      rules,
    },
    { ...opts, amount: 100 },
  );
}

let map;
function world() {
  if (map) return map;
  // Uses the local Dotted Map component's real geographic sampling dependency.
  const { points, addMarkers } = createMap({
    width: 200,
    height: 100,
    mapSamples: 7000,
  });
  const dots = points
    .map((p) => "M" + p.x.toFixed(1) + " " + p.y.toFixed(1) + "h.01")
    .join("");
  const ports = addMarkers([
    { lat: 30.2, lng: 120.2 },
    { lat: 51.9, lng: 4.5 },
    { lat: 1.3, lng: 103.8 },
    { lat: 40.7, lng: -74 },
  ]);
  const markers = ports
    .map(
      ({ x, y }) =>
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="1.45" fill="#ff9b5c"/><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="3.4" fill="none" stroke="#ffbf93" stroke-width=".4"/>',
    )
    .join("");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><path d="' +
    dots +
    '" stroke="#6ad8b7" stroke-linecap="round" stroke-width="1.34"/>' +
    markers +
    "</svg>";
  map =
    'url("data:image/svg+xml;base64,' +
    Buffer.from(svg).toString("base64") +
    '")';
  return map;
}
export function mapLicense() {
  return readFileSync(
    path.join(process.cwd(), "node_modules/svg-dotted-map/LICENSE"),
    "utf8",
  );
}
const queries = {
  wide: "(min-width:880px)",
  desktop: "(min-width:1080px)",
  small: "(max-width:879px)",
  phone: "(max-width:520px)",
  hover:
    "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
  motion: "(prefers-reduced-motion:no-preference)",
};
function steps(selector) {
  const s = "html:root:root " + selector;
  return `
${s}[data-uil-step=identity] [data-uil-credential],${s}[data-uil-step=identity] [data-uil-submit],${s}[data-uil-step=identity] .uil-back,${s}[data-uil-step=credential] [data-uil-identity],${s}[data-uil-step=credential] .uil-continue{display:none!important}
${s} .uil-continue,${s} .uil-back{cursor:pointer;display:flex;align-items:center;justify-content:center;font:inherit;font-weight:600;min-height:44px;padding:0 16px;border:0;border-radius:12px}
${s} .uil-continue{margin-top:22px;width:100%;background:#075740;color:#fff}
${s} .uil-back{background:transparent;color:#0b5c47;padding:0;min-height:34px;margin:10px 0 -10px}
${s} button:focus-visible{outline:2px solid #b54e12;outline-offset:3px}
@media(prefers-reduced-motion:no-preference){
${s} [data-uil-identity],${s} [data-uil-credential]{animation:uil-step-in .2s ease-out}
@keyframes uil-step-in{from{opacity:.28;transform:translateY(5px)}to{opacity:1;transform:none}}
}`;
}
export function output(v, route) {
  if (!v) return [];
  const sheets = [],
    actions = new Set();
  for (const r of v.rules) {
    if (r.motion) continue;
    if (r.style["--uil-step"] === "yes") actions.add(r.selector);
    const media = queries[r.media];
    const host =
      "html:root:root:root:root" +
      (["motion", "hover"].includes(r.media)
        ? ":not(.is-motion-reduced)"
        : "") +
      " ";
    const css = Object.entries(r.style)
      .map(([k, value]) => k + ":" + value + " !important")
      .join(";");
    const selector = host + r.selector + r.tail;
    sheets.push(
      (media ? "@media " + media + "{" : "") +
        selector +
        "{" +
        css +
        "}" +
        (media ? "}" : ""),
    );
  }
  let css = sheets.join("\n");
  if (css.includes("var(--uil-world)"))
    css = "html:root{--uil-world:" + world() + "}\n" + css;
  return [
    { selector: "body", css, route },
    ...v.rules
      .filter((r) => r.motion)
      .map((r) => ({
        selector: r.selector,
        css: "",
        route,
        behavior: "interaction",
        motion: playbackMotion(r.motion),
      })),
    ...Array.from(actions, (selector) => ({
      selector,
      behavior: "steps",
      css: steps(selector),
      route,
    })),
  ];
}
