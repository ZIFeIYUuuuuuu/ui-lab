const root = document.querySelector("main");
const clamp = (n) => Math.max(0, Math.min(1, n));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const limit = 1016;
const card = new URLSearchParams(location.search).has("card");
function render() {
  let y = root.scrollTop;
  if (reduced.matches) y = Math.round(y / 100) * 100;
  const frame = document.querySelector("figure");
  frame.style.top = (658 - y) / 10 + "vh";
  frame.firstChild.style.transform = "translateY(" + (y + 2) / 34 + "%)";
}
function layout() {
  render();
}
document.querySelector(".track").style.height = limit + "px";
root.scrollTop = card ? 508 : 508;
root.addEventListener("scroll", render);
reduced.addEventListener("change", render);
window.addEventListener("resize", layout);
layout();
