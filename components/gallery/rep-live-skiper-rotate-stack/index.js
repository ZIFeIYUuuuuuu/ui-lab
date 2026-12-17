const main = document.querySelector("main"),
  reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (x) => Math.max(0, Math.min(x, 1));
let frame,
  position = 0;
function update() {
  cancelAnimationFrame(frame);
  const target = Math.max(0, (main.scrollTop - 8) / innerHeight);
  position += reduced.matches ? target - position : (target - position) * 0.22;
  document.querySelectorAll("img").forEach((el, i) => {
    let t = clamp(position - i);
    el.style.transform =
      "translateY(" +
      clamp(i - position) * 100 +
      "%) rotate(" +
      (reduced.matches ? 0 : 5 * t) +
      "deg) scale(" +
      (1 - 0.3 * t) +
      ")";
  });
  if (Math.abs(position - target) > 0.00001)
    frame = requestAnimationFrame(update);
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
