const main = document.querySelector("main"),
  reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (x) => Math.max(0, Math.min(x, 1));
function update() {
  const y = clamp((main.scrollTop - 8) / (2.75 * innerHeight)) * innerHeight;
  document
    .querySelectorAll("div")
    .forEach(
      (el, i) =>
        (el.style.transform =
          "translateY(" +
          (reduced.matches ? innerHeight * 0.8 : y * [2, 3.3, 1.25, 3][i]) +
          "px)"),
    );
}
main.addEventListener("scroll", update);
window.addEventListener("resize", update);
reduced.addEventListener("change", update);
update();
let wheelFrame, goal;
main.addEventListener(
  "wheel",
  (event) => {
    if (reduced.matches || event.ctrlKey || event.deltaMode || !event.deltaY)
      return;
    const max = main.scrollHeight - main.clientHeight;
    if (!wheelFrame) goal = main.scrollTop;
    goal = Math.min(max, Math.max(0, goal + event.deltaY));
    event.preventDefault();
    cancelAnimationFrame(wheelFrame);
    let current = main.scrollTop;
    function move() {
      current += (goal - current) * 0.105;
      if (Math.abs(goal - current) < 0.6) {
        main.scrollTop = goal;
        wheelFrame = 0;
        return;
      }
      main.scrollTop = current;
      wheelFrame = requestAnimationFrame(move);
    }
    move();
  },
  { passive: false },
);
main.addEventListener("pointerdown", () => {
  cancelAnimationFrame(wheelFrame);
  wheelFrame = 0;
});
