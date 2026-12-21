const root = document.querySelector("main");
const clamp = (n) => Math.max(0, Math.min(1, n));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const limit = 8046;
const card = new URLSearchParams(location.search).has("card");
function render() {
  let y = root.scrollTop;
  if (reduced.matches) y = Math.round(y / 800) * 800;
  const t = clamp((y - 38) / 8000);
  document
    .querySelectorAll("article")
    .forEach((el, k) => el.style.setProperty("--p", clamp(t * 3 - k)));
  document.querySelector("aside").style.transform =
    "scale(" + t + "," + clamp(t * 3) + ")";
}
function layout() {
  document.querySelector("section").style.transform =
    "scale(" + Math.min(1, innerWidth / 1344, innerHeight / 550) + ")";
  render();
}
document.querySelector(".track").style.height = limit + "px";
root.scrollTop = card ? 7930 : 5000;
root.addEventListener("scroll", render);
reduced.addEventListener("change", render);
window.addEventListener("resize", layout);
layout();
