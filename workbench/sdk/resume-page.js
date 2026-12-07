import { connectStudio } from "./index.js";
const query = new URLSearchParams(location.search);
if (
  window.parent !== window &&
  query.has("studioProject") &&
  !document.querySelector("style[data-studio-preview]")
) {
  connectStudio({ project: query.get("studioProject") });
}
