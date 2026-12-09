import React from "react";
import { createRoot } from "react-dom/client";

export function mountReactDemo(Component, { stage, props = {} } = {}) {
  const page = document.documentElement;
  const query = new URLSearchParams(location.search);
  if (query.get("preview") === "card") page.dataset.preview = "card";
  if (query.get("embed") === "1") page.dataset.embed = "1";
  if (stage) page.dataset.stage = stage;
  const target = document.getElementById("root") || document.body.appendChild(document.createElement("div"));
  target.id = "root";
  const root = createRoot(target);
  root.render(<Component {...props} />);
  return root;
}
