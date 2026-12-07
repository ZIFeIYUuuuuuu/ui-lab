// One backing surface follows the active control. The links and buttons keep
// their native click, keyboard and touch behavior.
export function attachHoverFill(group) {
  const fill = document.createElement("span");
  fill.className = "hover-fill-surface";
  fill.ariaHidden = "true";
  group.prepend(fill);
  let target = null;

  function moveTo(control) {
    if (!control) {
      target = null;
      fill.classList.remove("visible");
      return;
    }
    if (!target) {
      // Set the first position before fading in, so entry from the right
      // never slides in from the previous control or from the page origin.
      fill.style.transition = "none";
    }
    fill.style.transform = "translateX(" + control.offsetLeft + "px)";
    fill.style.width = control.offsetWidth + "px";
    if (!target) {
      fill.getBoundingClientRect();
      fill.style.removeProperty("transition");
    }
    target = control;
    fill.classList.add("visible");
  }

  const controlFor = node => node?.closest("a, button");
  group.addEventListener("pointerover", event => {
    if (event.pointerType === "touch") return;
    const control = controlFor(event.target);
    if (control) moveTo(control);
  });
  group.addEventListener("pointerleave", () => moveTo(group.querySelector(":focus-visible")));
  group.addEventListener("focusin", event => moveTo(controlFor(event.target)));
  group.addEventListener("focusout", event => {
    if (!group.contains(event.relatedTarget)) moveTo(controlFor(group.querySelector(":hover:is(a,button)")));
  });
}
