import { inspectStudio } from "./inspector.js";

// Built-in and registered HTML pages already load a project stylesheet. Retain
// the host stylesheet, but remove our previously published layer in the editor.
export async function composePage({ project, appliedCSS, readySelector }) {
  const style = document.createElement("style");
  const baseline = appliedCSS.split("/* ui-lab:composition */")[0];
  style.textContent = baseline;
  style.dataset.studioSheet = project;
  document.head.append(style);
  const send = (data) => parent.postMessage(data, location.origin);
  const started = performance.now();
  while (readySelector && !document.querySelector(readySelector)) {
    if (performance.now() - started > 18000) {
      send({ studio: "error", message: "页面未能加载选取目标" });
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 90));
  }
  window.addEventListener("message", (e) => {
    if (
      e.origin !== location.origin ||
      e.source !== parent ||
      e.data?.studio !== "present"
    )
      return;
    const { id, designs } = e.data;
    if (!designs.every((d) => d.route === location.pathname && !d.behavior)) {
      send({ studio: "error", message: "当前页面不能加载该组合" });
      return;
    }
    style.textContent = baseline + "\n" + designs.map((d) => d.css).join("\n");
    send({ studio: "presented", id });
  });
  inspectStudio("sheet-" + project, location.origin);
}
