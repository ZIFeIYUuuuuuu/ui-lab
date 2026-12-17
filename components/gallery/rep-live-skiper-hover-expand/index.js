const main = document.querySelector("main"),
  reduced = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (x) => Math.max(0, Math.min(x, 1));
const buttons = [...document.querySelectorAll("button")];
function openPanel(selected) {
  buttons.forEach((b) => {
    b.classList.toggle("open", b === selected);
    b.setAttribute("aria-expanded", String(b === selected));
  });
}
buttons.forEach((b) => {
  for (const event of ["pointerenter", "focus", "click"])
    b.addEventListener(event, () => openPanel(b));
});
openPanel(buttons[15]);
