const params = new URLSearchParams(location.search);
const card = params.get("preview") === "card" || params.get("mode") === "card";
const stage = document.getElementById("system-stage");
const content = document.getElementById("specimen");
const root = document.documentElement;
if (card) root.dataset.preview = "card";
if (params.has("embed") || params.get("mode") === "embed") root.dataset.embed = "1";
if (parent !== window)
  parent.postMessage({ type: "ui-lab-card-stage", stage: "light" }, location.origin);
function reportReady() {
  if (!content.childElementCount) return;
  root.dataset.mounted = "true";
  observer.disconnect();
}
const observer = new MutationObserver(reportReady);
observer.observe(content, { childList: true });
reportReady();
let pending;
function sizeSample() {
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(() => {
    const computed = getComputedStyle(stage);
    const available =
      stage.clientWidth - parseFloat(computed.paddingLeft) - parseFloat(computed.paddingRight);
    const natural = content.scrollWidth;
    const factor = Math.min(1, available / Math.max(1, natural));
    const target = factor < 0.99 ? Math.max(card ? 0.52 : 0.68, factor) : 1;
    if (Math.abs(Number(content.style.zoom || 1) - target) > 0.015) content.style.zoom = String(target);
  });
}
new ResizeObserver(sizeSample).observe(stage);
window.addEventListener("load", sizeSample, { once: true });
document.fonts.ready.then(sizeSample);
content.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (link && !link.getAttribute("href").startsWith("#")) event.preventDefault();
});
