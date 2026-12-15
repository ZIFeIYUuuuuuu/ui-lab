import React from "react";
import { createRoot } from "react-dom/client";
import "../../_shared/tailwind-stage.css";
import Demo from "./ai-model-selector.tsx";

const root = document.getElementById("root");
root.style.minHeight = "520px";
document.body.style.display = "grid";
document.body.style.minHeight = "100dvh";
document.body.style.alignItems = "center";
root.style.paddingTop = "390px";
function fit() {
  root.style.zoom = Math.min(1, innerWidth / 800, innerHeight / Math.max(520, root.offsetHeight));
}
new ResizeObserver(fit).observe(root);
fit();
window.addEventListener("resize", fit);
createRoot(root).render(<Demo />);
