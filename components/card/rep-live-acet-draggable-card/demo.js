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
let order = 0;
for (const photo of document.querySelectorAll("figure")) {
  let start,
    x = 0,
    y = 0,
    dx = 0,
    dy = 0;
  function render(rx = 0, ry = 0, scale = 1) {
    photo.style.transform =
      "translate(" +
      x +
      "px," +
      y +
      "px) scale(" +
      scale +
      ") rotateX(" +
      rx +
      "deg) rotateY(" +
      ry +
      "deg)";
    photo.style.setProperty("--light", Math.abs(ry) / 125);
  }
  function move(a, b) {
    x = Math.min(582 - photo.offsetLeft, Math.max(-240 - photo.offsetLeft, a));
    y = Math.min(920 - photo.offsetTop, Math.max(-336 - photo.offsetTop, b));
  }
  photo.onpointerdown = (e) => {
    photo.setPointerCapture(e.pointerId);
    photo.style.zIndex = ++order;
    start = { x: e.clientX, y: e.clientY, ox: x, oy: y };
    photo.style.transition = "none";
    dx = dy = 0;
  };
  photo.onpointermove = (e) => {
    if (start) {
      let ratio = main.offsetWidth / main.getBoundingClientRect().width,
        oldX = x,
        oldY = y;
      move(
        start.ox + (e.clientX - start.x) * ratio,
        start.oy + (e.clientY - start.y) * ratio,
      );
      dx = x - oldX;
      dy = y - oldY;
    }
    if (reduced) {
      render();
      return;
    }
    let r = photo.getBoundingClientRect(),
      a = (e.clientX - r.left) / r.width - 0.5,
      b = (e.clientY - r.top) / r.height - 0.5;
    photo.style.opacity = 1 - Math.abs(a) * 0.2;
    render(-b * 36, a * 36, 1.02);
  };
  function settle() {
    photo.style.opacity = 1;
    render();
  }
  photo.onlostpointercapture = () => {
    start = null;
    photo.style.transition = "";
    if (!reduced) move(x + dx * 2, y + dy * 2);
    settle();
  };
  photo.onpointerleave = () => {
    if (!start) settle();
  };
  photo.onkeydown = (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      photo.style.zIndex = ++order;
      move(
        x + 20 * ((e.key === "ArrowRight") - (e.key === "ArrowLeft")),
        y + 20 * ((e.key === "ArrowDown") - (e.key === "ArrowUp")),
      );
      render();
    }
  };
}
