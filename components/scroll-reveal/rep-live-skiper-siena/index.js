const viewport = document.querySelector("main"),
  motion = matchMedia("(prefers-reduced-motion: reduce)"),
  clamp = (value) => Math.max(0, Math.min(1, value));
const hero = document.querySelector("header img"),
  frame = document.querySelector("figure");
function draw(y, h, reduce) {
  const zoom = reduce
    ? 0
    : 0.3 * clamp((y + h - frame.offsetTop - 8) / (h + frame.offsetHeight));
  hero.style.transform =
    "translateY(" +
    (reduce ? 0 : 30 * clamp((y - 8 - 0.02 * h) / (0.68 * h))) +
    "%)";
  frame.style.transform = "scale(" + (1 - zoom) + ")";
  frame.querySelector("img").style.transform = "scale(" + (1 + zoom) + ")";
}
function render() {
  draw(viewport.scrollTop, viewport.clientHeight, motion.matches);
}
viewport.addEventListener("scroll", render, { passive: true });
window.addEventListener("resize", render);
motion.addEventListener("change", render);
document.fonts.ready.then(render);
render();
