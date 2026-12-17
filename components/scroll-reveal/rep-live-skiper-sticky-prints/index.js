const viewport = document.querySelector("main"),
  motion = matchMedia("(prefers-reduced-motion: reduce)"),
  clamp = (value) => Math.max(0, Math.min(1, value));
const cards = document.querySelectorAll("figure");
function draw(y, h, reduce) {
  cards.forEach((card, i) => {
    const angle = reduce
      ? 0
      : Math.max(0, (y - 8 - h * (0.405 + 0.9 * i)) / 100);
    card.style.transform =
      "scale(" + Math.max(0.4, 1 - angle / 100) + ") rotate(" + angle + "deg)";
    card.firstElementChild.style.transform = "rotate(" + -angle + "deg)";
  });
}
function render() {
  draw(viewport.scrollTop, viewport.clientHeight, motion.matches);
}
viewport.addEventListener("scroll", render, { passive: true });
window.addEventListener("resize", render);
motion.addEventListener("change", render);
document.fonts.ready.then(render);
render();
