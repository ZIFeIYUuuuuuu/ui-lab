const viewport = document.querySelector("main"),
  motion = matchMedia("(prefers-reduced-motion: reduce)"),
  clamp = (value) => Math.max(0, Math.min(1, value));
const tiles = document.querySelectorAll("figure"),
  images = document.querySelectorAll("img"),
  panel = document.querySelector("section+section"),
  poses = [
    [2150, -450, -45, 0.7],
    [1720, -720, -67, 1],
    [1380, -380, -38, 0.8],
    [1890, -890, -82, 0.9],
    [2540, -540, -53, 1],
    [1760, -760, -71, 1],
    [1420, -420, -42, 0.75],
    [1950, -950, -89, 0.85],
    [1480, -480, -48, 0.7],
    [1800, -800, -75, 0.8],
    [1350, -350, -35, 0.8],
    [1920, -920, -85, 0.9],
    [1580, -580, -58, 0.65],
    [1740, -740, -69, 1],
    [1440, -440, -44, 0.75],
    [1830, -830, -78, 0.95],
    [1510, -510, -51, 0.7],
    [1940, -940, -87, 0.8],
    [1390, -390, -39, 1],
    [1780, -780, -73, 0.85],
  ];
function draw(y, h, reduce) {
  const progress = reduce ? 1 : clamp((y - panel.offsetTop - 8) / (2 * h));
  tiles.forEach((tile, i) => {
    const col = Math.abs((i % 7) - 3),
      start = [50.8794, 97.8909, 157.85, 228.551][col],
      mid = [17.865, 34.74, 56.97, 84.1737][col],
      t = (y * 800) / h,
      shift = reduce
        ? 0
        : t < 100
          ? mid + (start - mid) * (1 - t / 100) ** 1.3
          : mid * clamp((300 - t) / 200) ** 3;
    tile.style.opacity = 1 - shift / 450;
    tile.style.transform = "translateY(" + shift + "%)";
  });
  images.forEach((img, i) => {
    const [dy, z, angle, end] = poses[i],
      p = clamp(progress / end);
    img.style.opacity = p;
    img.style.transform =
      "translateY(" +
      dy * (1 - p) +
      "px) translateZ(" +
      z * (1 - p) +
      "px) rotateX(" +
      angle * (1 - p) +
      "deg)";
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
