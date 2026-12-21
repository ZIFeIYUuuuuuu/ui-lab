const frame = document.querySelector("main"),
  scene = frame.firstElementChild;
const mask = scene.firstElementChild,
  panel = mask.firstElementChild,
  toggle = panel.querySelector("button");
function openMenu(open) {
  mask.style.height = open
    ? "100vh"
    : panel.querySelector("nav").offsetHeight + 17 + "px";
  panel.style.gap = open ? "8px" : "1px";
  toggle.textContent = open ? "Close" : "Menu";
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.onclick = () =>
  openMenu(toggle.getAttribute("aria-expanded") !== "true");
document.onkeydown = (e) => {
  if (e.key === "Escape") openMenu(false);
};
const languages = [...panel.querySelectorAll("button")].slice(1);
languages.forEach(
  (b) =>
    (b.onclick = () =>
      languages.forEach((x) => x.classList.toggle("text-red-500", x === b))),
);
openMenu(false);
window.onresize = () =>
  openMenu(toggle.getAttribute("aria-expanded") === "true");
