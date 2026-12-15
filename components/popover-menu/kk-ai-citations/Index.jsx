import React from "react";
import { createRoot } from "react-dom/client";
import "../../_shared/tailwind-stage.css";
import Demo from "./ai-citations.tsx";

const root = document.getElementById("root");
root.style.minHeight = "520px";
document.body.style.display = "grid";
document.body.style.minHeight = "100dvh";
document.body.style.alignItems = "center";
function fit() {
  root.style.zoom = Math.min(1, innerWidth / 800, innerHeight / Math.max(520, root.offsetHeight));
}
new ResizeObserver(fit).observe(root);
fit();
window.addEventListener("resize", fit);
// Keep upstream source labels visible in the offline preview.
new MutationObserver(() => {
  for (const link of root.querySelectorAll("a[href]")) link.removeAttribute("href");
}).observe(root, { childList: true, subtree: true });
createRoot(root).render(<Demo />);
