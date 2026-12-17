const main = document.querySelector("main"),
  reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
function fit() {
  main.style.setProperty(
    "--fit",
    Math.min(innerWidth / main.offsetWidth, innerHeight / main.offsetHeight, 1),
  );
}
fit();
window.addEventListener("resize", fit);
const set = (k, v) => main.style.setProperty("--" + k, v);
let timer;
main.onpointerenter = () => {
  timer = setTimeout(() => set("duration", "0s"), 300);
};
main.onpointermove = (e) => {
  let r = main.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 100) / r.width,
    y = ((e.clientY - r.top) * 100) / r.height;
  set("m-x", x + "%");
  set("m-y", y + "%");
  set("bg-x", 50 + (x - 50) / 4 + "%");
  set("bg-y", 50 + (y - 50) / 3 + "%");
  if (!reduced) {
    set("rx", (50 - x) / 8.75 + "deg");
    set("ry", (y - 50) / 5 + "deg");
  }
};
main.onpointerleave = () => {
  clearTimeout(timer);
  set("duration", "300ms");
  set("rx", "0deg");
  set("ry", "0deg");
};
