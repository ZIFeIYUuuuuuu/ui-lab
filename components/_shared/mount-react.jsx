import React from "react";
import { createRoot } from "react-dom/client";

function darkBackground(target) {
  for (const node of [target, document.body, document.documentElement]) {
    const color = getComputedStyle(node).backgroundColor;
    const channels = color.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/);
    if (!channels || Number(channels[4]) === 0) continue;
    return channels[1] * .2126 + channels[2] * .7152 + channels[3] * .0722 < 128;
  }
  return false;
}

function fitCard(target, stage) {
  for (const node of [document.documentElement, document.body]) {
    node.style.setProperty("overflow", "hidden", "important");
  }
  // Some standalone demos do not load tailwind-stage.css.
  if (!getComputedStyle(document.documentElement).getPropertyValue("--card-scrollbars")) {
    const style = document.createElement("style");
    style.textContent = `
      html, body, body * { scrollbar-width: none; -ms-overflow-style: none; }
      ::-webkit-scrollbar { display: none; }
    `;
    document.head.append(style);
  }
  const viewport = document.createElement("div");
  Object.assign(viewport.style, {
    position: "fixed", inset: "0", padding: "4px", display: "grid",
    gridTemplateColumns: "minmax(min-content, 1fr)", placeContent: "center", placeItems: "center", overflow: "clip",
  });
  target.replaceWith(viewport);
  viewport.append(target);
  target.style.zoom = "1";
  target.style.transformOrigin = "center center";
  let pending;
  let reported;
  function fit() {
    pending = null;
    const width = Math.max(target.offsetWidth, target.scrollWidth, 1);
    const height = Math.max(target.offsetHeight, target.scrollHeight, 1);
    const scale = Math.min((viewport.clientWidth - 8) / width, (viewport.clientHeight - 8) / height, 1);
    target.style.transform = `scale(${scale})`;
    const tone = stage === "dark" || darkBackground(target) ? "dark" : "light";
    if (tone !== reported) {
      window.parent.postMessage({ type: "ui-lab-card-stage", stage: tone }, location.origin);
      reported = tone;
    }
  }
  function scheduleFit() {
    pending ??= requestAnimationFrame(fit);
  }
  const observer = new ResizeObserver(scheduleFit);
  observer.observe(viewport);
  observer.observe(target);
  new MutationObserver(scheduleFit).observe(document.documentElement, { attributes: true, attributeFilter: ["data-ui-theme"] });
  scheduleFit();
}

export function mountReactDemo(Component, { stage, props = {} } = {}) {
  const page = document.documentElement;
  const query = new URLSearchParams(location.search);
  const embed = query.get("embed") === "1" || query.get("mode") === "embed";
  const card = !embed && query.get("preview") === "card";
  if (card) page.dataset.preview = "card";
  if (embed) page.dataset.embed = "1";
  if (stage) page.dataset.stage = stage;
  const target = document.getElementById("root") || document.body.appendChild(document.createElement("div"));
  target.id = "root";
  if (card) fitCard(target, stage);
  const root = createRoot(target);
  root.render(<Component {...props} />);
  return root;
}
