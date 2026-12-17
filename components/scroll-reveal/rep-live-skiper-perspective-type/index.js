const viewport = document.querySelector("main"),
  motion = matchMedia("(prefers-reduced-motion: reduce)"),
  clamp = (value) => Math.max(0, Math.min(1, value));
const text = document.querySelector("p");
function draw(y, h, reduce) {
  text.style.transform = reduce
    ? "none"
    : "rotateX(30deg) translateY(" +
      Math.min(487, text.offsetHeight * 0.58) * (1 - clamp((y - 8) / (2 * h))) +
      "px) translateZ(10px)";
}
function render() {
  draw(viewport.scrollTop, viewport.clientHeight, motion.matches);
}
viewport.addEventListener("scroll", render, { passive: true });
window.addEventListener("resize", render);
motion.addEventListener("change", render);
document.fonts.ready.then(render);
render();
