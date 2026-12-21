const frame = document.querySelector("main"),
  scene = frame.firstElementChild,
  reduced = matchMedia("(prefers-reduced-motion: reduce)"),
  card = location.search.includes("card");
const photos = [...scene.querySelectorAll("figure")];
function project() {
  const H = innerHeight;
  photos.forEach((photo, i) => {
    const y = photo.getBoundingClientRect().top,
      sign = i % 2 ? 1 : -1,
      wrap = photo.firstElementChild;
    const second = i >= 24;

    const exit = reduced.matches
      ? 0
      : Math.min(1, Math.max(0, (-y - (78.8125 * H) / 800) / (3.147 * H)));
    const f = reduced.matches
      ? 0
      : Math.max(
          0,
          Math.min(1, second ? (y / H - 0.2) / 0.8 : curve(y / H, i >= 6)),
        );
    photo.style.transform = "none";
    if (reduced.matches) {
      wrap.style.filter = "none";
      wrap.style.transform = "none";
      wrap.firstElementChild.style.transform = "none";
      return;
    }
    wrap.style.filter =
      "blur(" +
      (f * 7 + exit * 4) +
      "px) brightness(" +
      (1 - f - exit) +
      ") contrast(" +
      (1 + 3 * f + 4 * exit) +
      ")";
    wrap.style.transform =
      "translate(" +
      sign * (40 * f + 20 * exit) +
      "%," +
      (second ? 40 : 100) * f +
      "%) translateZ(" +
      300 * (f + exit) +
      "px) rotate(" +
      sign * (-5 * f + exit) +
      "deg) rotateX(" +
      (70 * f - 50 * exit) +
      "deg) skewX(" +
      sign * ((second ? 5 : 20) * f - 10 * exit) +
      "deg)";
    wrap.firstElementChild.style.transform =
      "scaleY(" + (1 + 0.8 * (f + exit)) + ")";
  });
}
// Interpolate the measured entry and departure positions in viewport units.
function curve(y, later) {
  const stops = later
    ? [
        [0, 0],
        [0.50945, 0.087812],
        [0.81344, 0.471136],
        [1.15, 1],
      ]
    : [
        [-0.403, 0],
        [-0.0985, 0.00727],
        [0.20547, 0.225245],
        [0.41, 0.515484],
        [0.714, 1],
      ];
  for (let i = 1; i < stops.length; i++) {
    const [x, a] = stops[i - 1],
      [z, b] = stops[i];
    if (y <= z) return a + ((b - a) * (y - x)) / (z - x);
  }
  return 1;
}
reduced.addEventListener("change", project);
frame.onscroll = project;
window.onresize = project;
if (card) frame.scrollTop = innerHeight * 0.81;
project();
