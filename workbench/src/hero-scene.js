import { pixelTide } from "./pixel-tide.js";
import { mountSoundScene } from "./sound-scene/scene.js";

const page = document.documentElement;
const hero = document.querySelector(".hero");
const host = hero.querySelector(".hero-scene");
const toggle = hero.querySelector(".motion-toggle");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const tide = pixelTide(hero.querySelector(".pixel-tide"));
const draw = mountSoundScene(host);
const introEnd = 4760;
let time =
  page.classList.contains("intro-playing") && !reduced.matches ? 0 : introEnd;
let paused = reduced.matches;
let visible = true;
let frame = 0;
let previous = null;
let diameter = host.clientWidth;

function ramp(start, end) {
  const x = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return x * x * (3 - 2 * x);
}
function paint() {
  tide(time);
  draw(time, diameter);
  if (page.classList.contains("intro-playing")) {
    page.style.setProperty("--travel", ramp(680, 4550));
    page.style.setProperty("--heading-in", ramp(1150, 2850));
    page.style.setProperty("--details-in", ramp(1630, 3280));
    page.style.setProperty("--links-in", ramp(900, 2420));
    if (time >= introEnd) page.classList.remove("intro-playing");
  }
}
function tick(now) {
  if (previous !== null) time += now - previous;
  previous = now;
  paint();
  frame = requestAnimationFrame(tick);
}
function schedule() {
  cancelAnimationFrame(frame);
  previous = null;
  if (visible && !document.hidden && !paused)
    frame = requestAnimationFrame(tick);
}
function reflectPlayback() {
  toggle.textContent = paused ? "播放动画" : "暂停动画";
  toggle.setAttribute("aria-label", paused ? "播放背景动画" : "暂停背景动画");
}
toggle.hidden = false;
toggle.onclick = () => {
  paused = !paused;
  reflectPlayback();
  schedule();
};
reduced.addEventListener("change", () => {
  paused = reduced.matches;
  if (paused) time = Math.max(time, introEnd);
  paint();
  reflectPlayback();
  schedule();
});
new ResizeObserver(() => {
  diameter = host.clientWidth;
  paint();
}).observe(host);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible && time < introEnd) {
    time = introEnd;
    paint();
  }
  schedule();
}).observe(hero);
document.addEventListener("visibilitychange", schedule);
reflectPlayback();
paint();
schedule();
