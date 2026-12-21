const frame = document.querySelector("main"),
  scene = frame.firstElementChild;
const line = scene.querySelector("path");
function draw() {
  line.setAttribute(
    "stroke-dasharray",
    0.5 +
      0.5 *
        Math.min(1, Math.max(0, (frame.scrollTop - 8) / (innerHeight * 2.5))) +
      "px 1px",
  );
}
frame.onscroll = draw;
window.onresize = draw;
draw();
