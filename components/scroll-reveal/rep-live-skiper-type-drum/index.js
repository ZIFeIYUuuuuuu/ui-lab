const root = document.querySelector("main");
const clamp = (n) => Math.max(0, Math.min(1, n));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const limit = 2016;
const card = new URLSearchParams(location.search).has("card");
function render() {
  let y = root.scrollTop;
  if (reduced.matches) y = Math.round((y - 467.2) / 96) * 96 + 467.2;
  document.querySelector("ul").style.transform =
    "rotateX(" + (-73 + y * 0.15625) + "deg)";
}
function layout() {
  document.querySelector("section").style.transform =
    "scale(" + Math.min(1, innerWidth / 640, innerHeight / 390) + ")";
  render();
}
document.querySelector(".track").style.height = limit + "px";
root.scrollTop = card ? 1000 : 850;
root.addEventListener("scroll", render);
reduced.addEventListener("change", render);
window.addEventListener("resize", layout);
layout();
