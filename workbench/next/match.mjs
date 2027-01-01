// The library is queried by the job of the selected control. Highly specialised
// actions must stay explicit choices; a form container never becomes a tilt card.
import { compatible } from "./interactions.mjs";
const suitability = {
  methods: ["tabs", "shared-transition"],
  nav: ["navigation", "tabs"],
  list: ["data-list", "gallery"],
  button: ["button", "signature-micro"],
  submit: ["button", "empty-loading"],
  field: ["input"],
  toolbar: ["toolbar", "command"],
  header: ["navigation", "toolbar"],
  footer: ["navigation"],
  image: ["gallery", "shared-transition"],
  panel: ["card", "shared-transition"],
  link: ["navigation", "button"],
  heading: ["signature-micro"],
  text: ["signature-micro"],
  section: ["data-list", "navigation"],
  page: ["navigation", "toolbar", "gallery"],
  form: ["input", "button", "tabs"],
};
const loginAllowed =
  /^tabs\/(?!sui-phototab)|^button\/(?:async-state-button|cui-metal-button|rep-live-hover-draw-outline|rb-specular-button)$|^input\/rb-code-slots$|^dialog\/rep-live-emil-steps$|^generative-canvas\/magic-dotted-map$/;
const supported = {
  login: [
    "tabs/sliding-segmented",
    "button/async-state-button",
    "dialog/rep-live-emil-steps",
    "generative-canvas/magic-dotted-map",
  ],
  fields: [
    "dialog/rep-live-emil-steps",
    "button/async-state-button",
    "input/rb-code-slots",
  ],
  submit: [
    "button/async-state-button",
    "button/cui-metal-button",
    "button/rep-live-hover-draw-outline",
  ],
  methods: [
    "tabs/sliding-segmented",
    "tabs/cui-direction-tabs",
    "tabs/an-fluid-tabs",
  ],
  image: [
    "gallery/shared-element-lightbox",
    "gallery/npm-photo-view",
    "gallery/kk-focal-point-picker",
  ],
  button: [
    "button/async-state-button",
    "button/rep-live-hover-spotlight",
    "button/rep-live-hover-draw-outline",
  ],
  field: ["input/rb-code-slots"],
  toolbar: [
    "toolbar/floating-selection-toolbar",
    "toolbar/dynamic-expandable-toolbar",
  ],
  list: ["data-list/virtual-filter-table", "data-list/sui-pinned-list"],
  nav: [
    "navigation/rep-vercel-breadcrumb-switcher",
    "navigation/rb-line-sidebar",
  ],
};
export function rankReferences(items, target, intent = "", decisions = []) {
  if (!target) return [];
  const role =
    target.auth && target.role === "page"
      ? "login"
      : target.parts.image && ["page", "panel"].includes(target.role)
        ? "image"
        : target.role;
  const motion = compatible(target).map((x) => x.id);
  const preferred = [...new Set([...motion, ...(supported[role] || [])])];
  const categories = suitability[role] || [];
  const words = intent.toLowerCase().match(/[a-z0-9-]{3,}|[一-龥]{2,}/g) || [];
  const keywords = new Set(
    words.flatMap((w) =>
      /[一-龥]/.test(w) && w.length > 2
        ? Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2))
        : w,
    ),
  );
  const counts = new Map();
  for (const d of decisions.slice(0, 40)) {
    if (d.role !== role) continue;
    for (const id of d.refs || [])
      counts.set(id, (counts.get(id) || 0) + (d.action === "reject" ? -2 : 1));
  }
  return items
    .flatMap((item) => {
      if (
        role === "image" &&
        target.parts?.article &&
        target.parts?.figure &&
        !/shared-element-lightbox|npm-photo-view|focal-point-picker|members|media-between-text|loupe|lens/.test(
          item.id,
        )
      )
        return [];
      if (target.auth && !loginAllowed.test(item.id)) return [];
      if (role === "field" && target.auth && !target.parts.input2) return [];
      if (role === "methods" && item.category !== "tabs") return [];
      if (target.controls?.inputs > 0 && item.category === "card") return [];
      if (
        /(?:hold-button|sui-button-copy|voice|hamburger|emoji|music-toggle|vote|heart|password-strength|file-upload|signature-pad)/.test(
          item.id,
        ) &&
        !intent.includes(item.zhName)
      )
        return [];
      const position = preferred.indexOf(item.id),
        category = categories.indexOf(item.category);
      if (position < 0 && category < 0) return [];
      const content = [item.zhName, item.name, item.id, item.summary]
        .join(" ")
        .toLowerCase();
      let score = position >= 0 ? 16 - position : 6 - category;
      if (motion.includes(item.id)) score += 35;
      for (const word of keywords) if (content.includes(word)) score += 10;
      if (/分步|先.+再|逐步/.test(intent) && item.id.includes("emil-steps"))
        score += 40;
      if (/分栏|品牌|地图|外贸/.test(intent) && item.id.includes("dotted-map"))
        score += 40;
      if (/密码|短信|验证码/.test(intent) && item.id.includes("code-slots"))
        score += 20;
      if (
        /登录方式|指示器|滑块/.test(intent) &&
        item.id.includes("sliding-segmented")
      )
        score += 32;
      score += Math.max(-8, Math.min(6, counts.get(item.id) || 0));
      return [{ id: item.id, score }];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((x) => x.id);
}
