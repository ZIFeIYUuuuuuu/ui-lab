import React from "react";
import { createRoot } from "react-dom/client";
import { Studio } from "./main.jsx";
import panels from "./studio.css?inline";
import desktop from "./desktop.css?inline";

// Keep the project's document, styles and focus intact when opening the tools.
export function mountProjectTools(pid, nativeHost) {
  const host = document.createElement("div");
  host.dataset.studioTools = "";
  host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647";
  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = panels.replaceAll(":root", ":host") + desktop + `
    :host { background: transparent; }
    .desktop-studio:not([data-native]) .viewer { pointer-events:auto; }
    .desktop-studio[data-native] > .wrap,
    .desktop-studio[data-native] .layout { background:transparent; }
    .desktop-studio[data-native] .viewer { display:none; }
    .panel,.versions,.project-menu,.pin-form,.workspace-dock,.workspace-hint,
    .anchor-tools,[role=alert] { pointer-events:auto; }
  `;
  const root = document.createElement("div");
  shadow.append(style, root);
  document.body.append(host);
  createRoot(root).render(<Studio pid={pid} nativeHost={nativeHost} />);
}
