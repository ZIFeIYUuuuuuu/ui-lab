import { NextStudio } from "../next/NextStudio.jsx";
import React from "react";
import { createRoot } from "react-dom/client";
import { Studio } from "../src/main.jsx";
import "../src/desktop.css";
import { nativePages } from "../native-pages.js";

const args = new URLSearchParams(location.search);
const pid = args.get("project") || "portrait";
const legacyPortrait =
  "/knowledge/principles/map-wxad-wxad-21/examples/comparison/index.html";
const nativeRoute = nativePages.get(pid);
if (
  nativeRoute &&
  (!args.get("page") ||
    args.get("page") === nativeRoute ||
    (pid === "portrait" && args.get("page") === legacyPortrait))
) {
  args.delete("page");
  args.set("project", pid);
  const url = new URL(nativeRoute, location.href);
  url.search = args.toString();
  url.hash = location.hash;
  location.replace(url);
} else {
  createRoot(document.getElementById("root")).render(
    /^(next|sheet)-/.test(pid) ? <NextStudio pid={pid} /> : <Studio pid={pid} />,
  );
}
