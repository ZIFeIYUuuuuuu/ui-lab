import React from "react";
import { createRoot } from "react-dom/client";
import "../../_shared/tailwind-stage.css";
globalThis.React = React;
const { default: Demo } = await import("./account-card.tsx");


const root = document.getElementById("root");
root.style.minHeight = "0";
document.body.style.display = "grid";
document.body.style.minHeight = "100dvh";
document.body.style.alignItems = "center";
function fit() {
  root.style.zoom = Math.min(1, innerWidth / 540, innerHeight / (root.offsetHeight + 4));
}
new ResizeObserver(fit).observe(root);
fit();
window.addEventListener("resize", fit);
createRoot(root).render(<Demo avatarUrl={new URL("./assets/account.jpg", import.meta.url).href} />);
