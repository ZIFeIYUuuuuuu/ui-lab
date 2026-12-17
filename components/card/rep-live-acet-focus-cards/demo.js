const main = document.querySelector("main"),
  reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
function fit() {
  main.style.setProperty(
    "--fit",
    Math.min(
      innerWidth / main.offsetWidth,
      innerHeight / main.offsetHeight,
      1.5,
    ),
  );
}
fit();
window.addEventListener("resize", fit);
