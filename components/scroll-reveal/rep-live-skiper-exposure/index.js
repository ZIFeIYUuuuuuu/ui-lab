const root = document.querySelector("main");
const clamp = (n) => Math.max(0, Math.min(1, n));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const limit = 9000;
const card = new URLSearchParams(location.search).has("card");
function render() {
  let y = root.scrollTop;
  if (reduced.matches) y = Math.min(4, Math.floor(y / 1800)) * 1800 + 900;
  const t = y / 1800;
  document.querySelector("aside div").style.height =
    (t === 5 ? 100 : (t % 1) * 100) + "%";
  document.querySelectorAll("figure").forEach((el, index) => {
    const p = clamp(t - index),
      f = 1 - clamp(2 * p);
    el.style.opacity = t - index > 1.5 || t <= index ? 0 : 1;
    el.style.clipPath = "inset(" + 100 * f + "% 0 0)";
    el.style.filter =
      "brightness(" + (1 + 2 * f) + ") contrast(" + (1 + 1.5 * f) + ")";
    el.style.transform = "scale(" + (1 - 0.25 * p) + ")";
  });
}
function layout() {
  render();
}
document.querySelector(".track").style.height = limit + "px";
root.scrollTop = card ? 2700 : 967;
root.addEventListener("scroll", render);
reduced.addEventListener("change", render);
window.addEventListener("resize", layout);
layout();
