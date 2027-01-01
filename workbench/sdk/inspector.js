// Runs only in the local preview. Never send input values, markup, or page text.
import { playbackController } from "./playback.js";

import { groups, detectGroup } from "./interaction-registry.js";

const safe = /^[a-zA-Z_][\w-]*$/;
let identificationCache;
export function identify(node, depth = 0) {
  if (!(node instanceof HTMLElement) || depth > 6) return "";
  if (!identificationCache) {
    identificationCache = new WeakMap();
    queueMicrotask(() => {
      identificationCache = undefined;
    });
  }
  if (identificationCache.has(node)) return identificationCache.get(node);
  const result = identifyOne(node, depth);
  if (result) identificationCache.set(node, result);
  return result;
}
function identifyOne(node, depth = 0) {
  if (!(node instanceof HTMLElement) || depth > 6) return "";
  if (node === document.body) return "body";
  const tag = node.localName;
  if (
    safe.test(node.id) &&
    !/^(_?r[_\d]|radix-)/i.test(node.id) &&
    document.querySelectorAll("#" + node.id).length === 1
  )
    return "#" + node.id;
  // Anchor a repeated record by identity before considering its position. Never use
  // form data, link queries or arbitrary text. A missing row must stop matching.
  for (const key of [
    "data-review-id",
    "data-studio-id",
    "data-row-key",
    "data-item-id",
    "data-key",
  ]) {
    const value = node.getAttribute(key);
    if (!value || !/^[-\w]{1,80}$/.test(value)) continue;
    const selector = tag + "[" + key + '="' + value + '"]';
    if (document.querySelectorAll(selector).length === 1) return selector;
  }
  const box = node.closest(
    "article,li,tr,[role=row],[role=listitem],[data-row-key],[data-item-id]",
  );
  if (
    box &&
    box.parentElement &&
    Array.from(box.parentElement.children).filter(
      (e) => e.tagName === box.tagName,
    ).length > 1
  ) {
    if (box === node) {
      for (const link of node.querySelectorAll("a[href]")) {
        const href = link.getAttribute("href");
        if (
          !href ||
          !/^#?\/(?!\/)[a-zA-Z0-9_./-]{1,170}$/.test(href) ||
          /token|password|authenticate|secret|credential/i.test(href)
        )
          continue;
        const selector = tag + ':has(a[href="' + href + '"])';
        if (document.querySelectorAll(selector).length === 1) return selector;
      }
      // No stable identity. Offer the surrounding group instead of a volatile index.
      return "";
    }
    const base = identify(box, depth + 1);
    if (!base) return "";
    for (const suffix of [
      tag,
      ...Array.from(node.classList)
        .filter((c) => safe.test(c) && !/^active|^selected|^is-/.test(c))
        .map((c) => tag + "." + c),
    ]) {
      const selector = base + " " + suffix;
      if (document.querySelectorAll(selector).length === 1) return selector;
    }
    const parent = node.parentElement;
    if (
      !parent ||
      Array.from(parent.children).filter((c) => c.localName === tag).length !==
        1
    )
      return "";
    const root = identify(parent, depth + 1);
    return root ? root + " > " + tag : "";
  }
  // Toolbar classes are often reused when a lazy sibling finishes mounting.
  // Prefer the parent section for these when a short stable path is available.
  const useSection =
    node.matches(groups.tools.selector) &&
    node.parentElement?.closest("section[id],section[class]");
  for (const cls of node.classList) {
    if (useSection) break;
    if (
      !safe.test(cls) ||
      /^(active|disabled|invalid|selected|open|focus|loading|error|is-)/.test(
        cls,
      )
    )
      continue;
    const sel = tag + "." + cls;
    if (document.querySelectorAll(sel).length === 1) return sel;
  }
  if (
    ["main", "nav", "footer", "header", "article", "form"].includes(tag) &&
    document.querySelectorAll(tag).length === 1
  )
    return tag;
  const parent = node.parentElement,
    scope = identify(parent, depth + 1);
  if (!scope) return "";
  const peers = Array.from(parent.children).filter((e) => e.localName === tag);
  return (
    scope +
    " > " +
    tag +
    (peers.length > 1 ? ":nth-of-type(" + (peers.indexOf(node) + 1) + ")" : "")
  );
}
const visible = (n) =>
  n instanceof HTMLElement &&
  !n.closest('[hidden],[inert],[aria-hidden="true"]') &&
  getComputedStyle(n).visibility === "visible" &&
  n.getBoundingClientRect().width > 2 &&
  n.getBoundingClientRect().height > 2;
const hasDialog = () =>
  Array.from(
    document.querySelectorAll("dialog[open],[role=dialog],[aria-modal=true]"),
  ).some(visible);
export const labelFor = {
  page: "整页",
  panel: "内容区域",
  form: "表单",
  login: "登录面板",
  fields: "输入区",
  field: "输入项",
  heading: "标题",
  brand: "品牌区",
  methods: "选项切换",
  button: "按钮",
  submit: "提交按钮",
  link: "链接",
  image: "图像",
  list: "列表",
  nav: "导航",
  text: "正文",
  section: "分区",
  header: "页眉",
  footer: "页脚",
  toolbar: "工具栏",
};
const dateFree = (label) =>
  label
    .replace(/\s+/g, " ")
    .replace(/\d{4,}/g, "…")
    .trim()
    .slice(0, 18);
export function inspect(structureOnly = false) {
  const body = document.body,
    main = body.querySelector("main,[role=main]") || body;
  const items = new Map(),
    form = Array.from(main.querySelectorAll("form")).find((x) =>
      x.querySelector(
        "input[type=password],input[autocomplete=current-password],input[autocomplete=one-time-code]",
      ),
    );
  const panel =
    form?.closest("section,article,[role=dialog]") || form?.parentElement;
  const page =
    main !== body && main.parentElement?.querySelector("header")
      ? main.parentElement
      : body;
  const parts = {
    page,
    main,
    header: page.querySelector("header"),
    footer: page.querySelector("footer"),
  };
  parts.brand = parts.header?.querySelector(
    ":scope > a,:scope > span,:scope > div",
  );
  parts.caption = parts.header?.querySelector(":scope > :nth-child(2)");
  function add(el, role, label) {
    if (!el || items.has(el) || !visible(el) || items.size >= 100) return;
    const selector = identify(el);
    if (
      !selector ||
      selector.length > 320 ||
      document.querySelector(selector) !== el
    )
      return;
    items.set(el, {
      selector,
      role,
      tag: el.localName,
      label: label || labelFor[role],
    });
  }
  add(page, "page", "整页");
  if (panel && form) {
    parts.panel = panel;
    parts.form = form;
    parts.title = panel.querySelector("h1,h2,h3");
    if (parts.title && parts.title.parentElement !== panel)
      parts.intro = parts.title.parentElement;
    parts.subtitle = parts.intro?.querySelector("p");
    parts.methods = panel.querySelector("[role=tablist],[role=group],nav");
    if (
      !parts.methods &&
      form.previousElementSibling?.querySelectorAll("button").length >= 2
    )
      parts.methods = form.previousElementSibling;
    parts.submit = form.querySelector(
      "button[type=submit],input[type=submit],button:not([type])",
    );
    parts.hint = parts.submit?.nextElementSibling;
    parts.assist = form.nextElementSibling;
    parts.notice = form.querySelector("[role=status]");
    add(panel, "login");
    add(parts.intro, "heading", "欢迎语");
    add(parts.methods, "methods", "登录方式");
    add(form, "fields", "登录表单");
    const inputs = Array.from(
      form.querySelectorAll("input:not([type=hidden])"),
    ).filter(visible);
    for (const [i, el] of inputs.slice(0, 5).entries()) {
      const num = i + 1;
      const field = Array.from(form.children).find((n) => n.contains(el));
      if (!field || field === el || field.querySelectorAll("input").length > 1)
        continue;
      parts["field" + num] = field;
      if (el.parentElement !== field) parts["box" + num] = el.parentElement;
      parts["input" + num] = el;
      parts["label" + num] = field.querySelector("label");
      add(field, "field", num === 1 ? "账号输入" : "凭据输入");
    }
    add(parts.submit, "submit", "登录按钮");
    add(parts.assist, "link", "辅助入口");
    add(parts.hint, "text", "说明文字");
  }
  add(parts.header, "header");
  if (parts.brand?.matches("a,[class*=brand],[class*=logo]"))
    add(parts.brand, "brand");
  add(parts.footer, "footer");
  const collections = new Set();
  const grouped = new Map();
  if (!form) {
    const candidates = Object.entries(groups)
      .filter(([, g]) => g.members)
      .map(([, g]) => g.selector);
    for (const el of body.querySelectorAll(candidates.join(","))) {
      if (el.closest("[data-uil-owned],nextjs-portal")) continue;
      const group = detectGroup(el);
      if (!group) continue;
      if (group.key === "cards") collections.add(el);
      grouped.set(el, group.key);
      add(el, group.role, group.label + " · " + group.count + " 项");
    }
    for (const editor of main.querySelectorAll("form:has(textarea)")) {
      const group = editor.parentElement;
      if (group?.matches("div") && group.children.length > 1)
        add(group, "panel", "编辑区与快捷操作");
    }
    const figure = main.querySelector("figure");
    const article = main.querySelector("article");
    if (
      figure &&
      article &&
      figure.parentElement === article.parentElement &&
      figure.querySelector("img")
    ) {
      parts.figure = figure;
      parts.article = article;
      parts.title = article.querySelector("h1,h2");
      parts.image = figure.querySelector("img");
      parts.credit = figure.querySelector("figcaption");
      parts.photo = parts.image.closest("button,a");
      parts.captionText = parts.photo?.querySelector("span");
      parts.bodyText = article.querySelector("p:last-child");
      parts.byline = article.querySelector("h2,h3");
      add(article, "section", "介绍区");
      add(figure, "panel", "图像与说明");
      add(parts.photo, "panel", "图片卡片");
      add(parts.image, "image", "照片");
      add(parts.captionText, "text", "图注");
      add(parts.credit, "text", "来源");
    }
    if (!parts.title) parts.title = main.querySelector("h1");
    if (!parts.subtitle) parts.subtitle = main.querySelector("p");
    if (!parts.image) parts.image = main.querySelector("img");
  }

  // Prefer meaningful ancestors for nested controls and mutually exclusive groups.
  const patterns = [
    ["[role=tablist],[role=group]", "methods"],
    ["[role=toolbar]", "toolbar"],
    ["nav,[role=navigation]", "nav"],
    ["form", "form"],
    ["ul,ol,[role=list]", "list"],
    ["section,article,aside,[role=dialog],[data-studio-id]", "panel"],
    ["button[type=submit]", "submit"],
    ["button,a,[role=button]", "button"],
    ["img", "image"],
    ["h1,h2,h3", "heading"],
    ["input,select,textarea", "field"],
    ["p", "text"],
  ];
  for (const [sel, role] of patterns) {
    for (const el of body.querySelectorAll(sel)) {
      if (items.size >= 100) break;
      if (
        el.closest("nextjs-portal,script,[data-uil-owned]") ||
        panel?.contains(el)
      )
        continue;
      if (role === "button" && el.closest("[role=tablist],[role=group]"))
        continue;
      if (role === "image" && el.closest("button,a")) continue;
      const short =
        !structureOnly && ["heading", "button"].includes(role)
          ? dateFree(el.getAttribute("aria-label") || el.textContent || "")
          : "";
      add(el, role, short ? labelFor[role] + " · " + short : undefined);
    }
  }
  for (const [el, t] of items) {
    const entries = Object.entries(parts).filter(
      ([, n]) => n instanceof HTMLElement && (n === el || el.contains(n)),
    );
    const named = { self: el, ...Object.fromEntries(entries) };
    if (collections.has(el)) {
      // Only send shared structure. Never include card titles, IDs or link URLs.
      const cards = [...el.querySelectorAll(groups.cards.members)];
      const card = cards[0];
      named.link =
        card.parentElement === el
          ? card.querySelector("a[href]")
          : card.parentElement;
      named.card = card;
      [...card.children].slice(0, 8).forEach((node, i) => {
        if (
          cards.every(
            (c) =>
              c.children.length === card.children.length &&
              c.children[i]?.localName === node.localName,
          )
        )
          named["cardPart" + (i + 1)] = node;
      });
    } else if (!panel?.contains(el) && el !== page) {
      for (const [key, sel] of [
        ["title", "h1,h2,h3"],
        ["subtitle", "p"],
        ["submit", "button[type=submit]"],
        ["media", "img"],
        ["items", "ul,ol"],
      ]) {
        const node = el.querySelector(sel);
        if (node && !named[key]) named[key] = node;
      }
      Array.from(el.children)
        .filter(visible)
        .slice(0, 8)
        .forEach((node, i) => {
          if (!["SCRIPT", "STYLE", "NEXTJS-PORTAL"].includes(node.tagName))
            named["child" + (i + 1)] = node;
          if (el.matches("div") && el.querySelector(":scope > form textarea")) {
            for (const [j, sub] of Array.from(node.children)
              .filter((n) => !n.hasAttribute("data-uil-owned") && visible(n))
              .slice(0, 6)
              .entries()) {
              if (sub.matches("div") && sub.querySelector("button,textarea"))
                named["group" + (i + 1) + "part" + (j + 1)] = sub;
            }
          }
        });
    }
    t.parts = Object.fromEntries(
      Object.entries(named)
        .map(([k, n]) => [k, identify(n)])
        .filter(([, s]) => s && s.length <= 320),
    );
    if (collections.has(el)) {
      const direct = named.card.parentElement === el;
      const card = t.selector + (direct ? " > article" : " > a > article");
      t.parts = { self: t.selector, card };
      if (!direct) t.parts.link = t.selector + " > a";
      for (const [slot, node] of Object.entries(named)) {
        if (
          !slot.startsWith("cardPart") ||
          !/^(header|footer|section|div|p|ul|h[1-6])$/.test(node.localName)
        )
          continue;
        const peers = Array.from(node.parentElement.children).filter(
          (n) => n.localName === node.localName,
        );
        const selector =
          card +
          " > " +
          node.localName +
          (peers.length === 1
            ? ""
            : `:nth-of-type(${peers.indexOf(node) + 1})`);
        if (selector.length <= 320) t.parts[slot] = selector;
      }
    }
    // Record a semantic capability, never labels, form contents or customer IDs.
    if (grouped.has(el)) {
      t.motionSlot = "self";
      t.groupKind = grouped.get(el);
    } else {
      for (const [slot, group] of Object.entries(named)) {
        if (
          group &&
          t.parts[slot] &&
          detectGroup(group)?.key === "disclosure"
        ) {
          t.motionSlot = slot;
          break;
        }
      }
    }
    const slots = new Map();
    for (const [slot, node] of Object.entries(named)) {
      if (node && t.parts[slot] && !slots.has(node)) slots.set(node, slot);
    }
    t.structure = Array.from(slots, ([node, slot]) => {
      let parent = node.parentElement;
      while (parent && !slots.has(parent)) parent = parent.parentElement;
      return [
        slot,
        slots.get(parent) || null,
        node.parentElement
          ? Array.from(node.parentElement.children).indexOf(node) + 1
          : 0,
        node.localName,
      ];
    });
    t.inside = [...items]
      .filter(([n]) => el.contains(n))
      .map(([, v]) => v.selector);
    t.ancestors = [...items]
      .filter(([n]) => n !== el && n.contains(el))
      .map(([, v]) => v.selector);
    const cs = getComputedStyle(el);
    t.visual = {
      width: cs.width,
      height: cs.height,
      background: cs.backgroundColor,
      ink: cs.color,
      radius: cs.borderRadius,
      fontSize: cs.fontSize,
      display: cs.display,
    };
    t.controls = {
      buttons: el.querySelectorAll("button").length,
      inputs: el.querySelectorAll("input,textarea").length,
      links: el.querySelectorAll("a").length,
    };
    t.auth = !!(form && (el.contains(form) || panel.contains(el)));
    t.stepReady = !!(
      t.parts.form &&
      t.parts.field1 &&
      t.parts.field2 &&
      t.parts.submit &&
      !t.parts.field3 &&
      /^(phone|username|email|tel)$/i.test(parts.input1?.id || "")
    );
  }
  return items;
}
function bounds(n) {
  if (!n) return null;
  const { x, y, width, height } = n.getBoundingClientRect();
  return { x, y, width, height };
}
export function inspectStudio(project, origin) {
  if (window.parent === window || window.__uiLabInspector) return;
  window.__uiLabInspector = true;
  const send = (studio, payload = {}) =>
    parent.postMessage({ studio, project, ...payload }, origin);
  let inventory = inspect(),
    mode = "browse",
    pointed,
    selection,
    rectStart,
    peers = [],
    visibleTools = false,
    raf = 0;
  const setPaused = playbackController();
  const root = document.createElement("div");
  root.dataset.uilOwned = "true";
  root.style.cssText =
    "position:fixed;inset:0;pointer-events:none;z-index:2147483646";
  const layer = root.attachShadow({ mode: "open" });
  document.body.append(root);
  const box = (rect, style) => {
    const el = document.createElement("div");
    el.style.cssText =
      "position:absolute;box-sizing:border-box;left:" +
      rect.x +
      "px;top:" +
      rect.y +
      "px;width:" +
      rect.width +
      "px;height:" +
      rect.height +
      "px;" +
      style;
    layer.append(el);
    return el;
  };
  function paint() {
    layer.replaceChildren();
    if (!visibleTools) return;
    if (
      (mode === "pick" || mode === "comment") &&
      pointed?.isConnected &&
      inventory.has(pointed)
    ) {
      const r = bounds(pointed);
      box(
        r,
        "border:1.5px solid #242422;box-shadow:0 0 0 1px #ffffffbf;border-radius:4px;background:#29292307;",
      );
      const label = box(
        { x: Math.max(4, r.x), y: Math.max(4, r.y - 26), width: 0, height: 23 },
        "width:auto;white-space:nowrap;background:#202020;color:white;border-radius:6px;padding:0 8px;font:500 12px/23px system-ui",
      );
      label.textContent = inventory.get(pointed).label;
    }
    for (const peer of peers) {
      const n = [...inventory].find(
        ([, t]) => t.selector === peer.selector,
      )?.[0];
      if (!n) continue;
      const b = bounds(n);
      const mark = box(
        {
          x: b.x + b.width * peer.x,
          y: b.y + b.height * peer.y,
          width: 0,
          height: 21,
        },
        "white-space:nowrap;width:auto;color:white;background:#434048;font:12px/21px system-ui;padding:1px 7px;border-radius:0 8px 8px 8px",
      );
      mark.textContent = "↖ " + peer.label;
    }
  }
  function report() {
    send("ready", {
      route: location.pathname,
      items: Array.from(inventory.values()),
      viewport: { width: innerWidth, height: innerHeight },
    });
  }
  function refresh(onlyItems = false) {
    inventory = inspect();
    if (onlyItems) send("inventory", { items: Array.from(inventory.values()) });
    else report();
    paint();
    anchor();
  }
  let lastEdges = "";
  function edgeInfo() {
    const footer = document.querySelector("footer"),
      header = document.querySelector("header");
    const edges = {
      bottom: footer
        ? Math.max(0, Math.min(120, Math.round(innerHeight - bounds(footer).y)))
        : 0,
      top: header
        ? Math.max(
            0,
            Math.min(120, Math.round(bounds(header).y + bounds(header).height)),
          )
        : 0,
    };
    if (lastEdges !== JSON.stringify(edges)) {
      lastEdges = JSON.stringify(edges);
      send("edges", { edges });
    }
  }
  function anchor() {
    edgeInfo();
    if (!selection) return;
    const n = Array.from(inventory).find(
      ([, t]) => t.selector === selection,
    )?.[0];
    send("anchor", { rect: bounds(n), selector: selection });
  }
  function hit(el) {
    for (let node = el; node; node = node.parentElement)
      if (inventory.has(node)) return node;
  }
  function choose(n, evt) {
    if (!n) return;
    const t = inventory.get(n),
      r = bounds(n);
    selection = t.selector;
    send("target", {
      mode,
      target: t,
      rect: r,
      point: {
        x: Math.max(0, Math.min(1, (evt.clientX - r.x) / r.width)),
        y: Math.max(0, Math.min(1, (evt.clientY - r.y) / r.height)),
      },
    });
  }
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.repeat || e.target.closest?.("[data-uil-owned]")) return;
      const shortcut = e.altKey && ["KeyA", "KeyD"].includes(e.code);
      if (
        hasDialog() ||
        (e.key === "Escape" && document.querySelector("[data-uil-tip]"))
      )
        return;
      const editable = e.target.closest?.(
        "input,textarea,select,[contenteditable=true]",
      );
      if (
        shortcut ||
        (visibleTools &&
          !editable &&
          (e.key === "Escape" ||
            (["ArrowLeft", "ArrowRight"].includes(e.key) &&
              !e.target.closest?.("button,a,[role=tablist]"))))
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
        send("shortcut", { key: e.code });
      }
    },
    true,
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!visibleTools || mode === "browse" || modal || e.button !== 0) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (mode === "region") rectStart = { x: e.clientX, y: e.clientY };
    },
    true,
  );
  function region(e) {
    return {
      x: Math.min(rectStart.x, e.clientX),
      y: Math.min(rectStart.y, e.clientY),
      width: Math.abs(rectStart.x - e.clientX),
      height: Math.abs(rectStart.y - e.clientY),
    };
  }
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!visibleTools || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const next = hit(document.elementFromPoint(e.clientX, e.clientY));
        if (pointed !== next) {
          pointed = next;
          paint();
        }
        if (rectStart) {
          paint();
          box(region(e), "border:1px dashed #111;background:#6661");
          return;
        }
        if (next) {
          const r = bounds(next);
          send("cursor", {
            selector: inventory.get(next).selector,
            x: (e.clientX - r.x) / r.width,
            y: (e.clientY - r.y) / r.height,
          });
        }
      });
    },
    { passive: true },
  );
  document.addEventListener(
    "pointerup",
    (e) => {
      if (!rectStart) return;
      const r = region(e);
      rectStart = null;
      paint();
      e.preventDefault();
      e.stopImmediatePropagation();
      refresh(true);
      const contained = Array.from(inventory.keys())
        .map((n) => ({ n, b: bounds(n) }))
        .filter(
          ({ b }) =>
            b.width &&
            b.height &&
            b.x >= r.x - 5 &&
            b.y >= r.y - 5 &&
            b.x + b.width <= r.x + r.width + 5 &&
            b.y + b.height <= r.y + r.height + 5,
        )
        .sort((a, b) => b.b.width * b.b.height - a.b.width * a.b.height);
      const near = hit(
        document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
      );
      const chosen = contained[0]?.n || near;
      if (chosen) choose(chosen, e);
    },
    true,
  );
  document.addEventListener("pointercancel", () => {
    rectStart = null;
    paint();
  });
  document.addEventListener("pointerleave", () => {
    pointed = null;
    paint();
  });
  document.addEventListener(
    "click",
    (e) => {
      if (!visibleTools || mode === "browse" || modal) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (mode === "region") return;
      // A data-backed list can finish mounting after the preview handshake.
      // Re-scan on actual selection without re-installing the current design.
      refresh(true);
      const el = hit(e.target);
      if (el) choose(el, e);
      else
        send("error", {
          message: "这里没有可独立定位的部件，可从范围菜单选取。",
        });
    },
    true,
  );
  window.addEventListener("message", (e) => {
    if (e.source !== parent || e.origin !== origin) return;
    const d = e.data;
    if (d?.studio === "probe" && e.ports[0]) {
      const port = e.ports[0],
        result = {};
      for (const selector of (d.selectors || []).slice(0, 12)) {
        const el = Array.from(inventory.keys()).find(
          (n) => inventory.get(n).selector === selector,
        );
        if (!el || !el.isConnected) continue;
        const cs = getComputedStyle(el);
        result[selector] = {
          viewport: innerWidth,
          width: el.offsetWidth,
          height: el.offsetHeight,
          display: cs.display,
          background: cs.backgroundColor,
          ink: cs.color,
          radius: cs.borderRadius,
          padding: cs.padding,
          font: cs.fontSize,
          family: cs.fontFamily,
          weight: cs.fontWeight,
          spacing: cs.letterSpacing,
          image: cs.backgroundImage !== "none",
        };
      }
      port.postMessage(result);
      port.close();
      return;
    }
    if (d?.studio === "hello") {
      lastEdges = "";
      refresh();
    }
    if (d?.studio === "dismissTip")
      document.dispatchEvent(new Event("uistudio:dismiss-tip"));
    if (d?.studio === "mode") {
      if (d.mode !== "browse" && d.mode !== mode) refresh(true);
      mode = d.mode;
      visibleTools = !!d.toolsVisible;
      pointed = null;
      rectStart = null;
      paint();
    }
    if (d?.studio === "selection") {
      selection = d.selector;
      anchor();
    }
    if (d?.studio === "ensureVisible") {
      const n = Array.from(inventory).find(
        ([, t]) => t.selector === d.selector,
      )?.[0];
      if (n) {
        const r = n.getBoundingClientRect();
        if (
          r.height < innerHeight - 220 &&
          (r.top < 84 || r.bottom > innerHeight - 136)
        )
          n.scrollIntoView({ block: "center", inline: "nearest" });
        anchor();
      }
    }
    if (d?.studio === "locate") {
      const node = Array.from(inventory).find(
        ([, t]) => t.selector === d.selector,
      )?.[0];
      node?.scrollIntoView({ block: "nearest", inline: "nearest" });
      selection = d.selector;
      anchor();
    }
    if (d?.studio === "playback") {
      document.documentElement.toggleAttribute("data-uil-paused", !!d.paused);
      setPaused(!!d.paused);
    }
    if (d?.studio === "peers") {
      peers = d.peers || [];
      paint();
    }
  });
  let observer = new ResizeObserver(anchor);
  observer.observe(document.body);
  for (const el of inventory.keys()) observer.observe(el);
  window.addEventListener("resize", () => {
    anchor();
    paint();
  });
  window.addEventListener(
    "scroll",
    () => {
      anchor();
      paint();
    },
    true,
  );
  let route = location.pathname;
  let modal = false,
    showingTip = false;
  const updateDialog = () => {
    const hasTip = !!document.querySelector("[data-uil-tip]");
    if (hasTip !== showingTip) {
      showingTip = hasTip;
      send("tip", { shown: hasTip });
    }
    const shown = hasDialog();
    if (shown !== modal) {
      modal = shown;
      send("dialog", { shown });
    }
  };
  const dialogs = new MutationObserver(updateDialog);
  dialogs.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      "open",
      "hidden",
      "aria-hidden",
      "inert",
      "aria-modal",
      "data-open",
    ],
  });
  document.addEventListener("toggle", updateDialog, true);
  updateDialog();
  const checkRoute = () => {
    if (route !== location.pathname) {
      route = location.pathname;
      setTimeout(refresh, 200);
    }
  };
  window.navigation?.addEventListener("currententrychange", checkRoute);
  window.addEventListener("popstate", checkRoute);
  report();
  edgeInfo();
}
