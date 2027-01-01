import { ipcRenderer } from "electron";

// Keep the host isolated. No bridge, DOM payload, input text, or raw key event
// leaves this world. A host that handled the shortcut first gets priority.
let cards = false;
for (const kind of [
  "pointerdown",
  "mousedown",
  "pointerup",
  "mouseup",
  "click",
]) {
  window.addEventListener(
    kind,
    (e) => {
      if (
        !(e instanceof MouseEvent) ||
        !e.isTrusted ||
        e.button !== 0 ||
        !e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        !(e.target instanceof Element) ||
        e.target.closest(
          "input,textarea,select,[contenteditable],[role=textbox],[data-private]",
        )
      )
        return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (kind === "click")
        ipcRenderer.send("lab:point-pick", e.clientX, e.clientY);
    },
    true,
  );
}
ipcRenderer.on("lab:deck", (_event, enabled: unknown) => {
  cards = enabled === true;
});
window.addEventListener("keydown", (event) => {
  if (
    !event.isTrusted ||
    event.defaultPrevented ||
    event.isComposing ||
    event.keyCode === 229 ||
    event.repeat
  )
    return;
  const origin = event.composedPath()[0];
  if (
    event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !event.shiftKey &&
    event.code === "KeyK"
  ) {
    if (
      origin instanceof Element &&
      origin.closest("dialog,[aria-modal=true]")
    )
      return;
    event.preventDefault();
    ipcRenderer.send("lab:shortcut", "palette");
    return;
  }
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (
    !(origin instanceof Element) ||
    origin.closest(
      "input,textarea,select,[contenteditable],[role=textbox],[role=combobox],dialog,[aria-modal=true]",
    )
  )
    return;
  if (event.altKey && event.code === "KeyP") {
    event.preventDefault();
    ipcRenderer.send("lab:shortcut", "freeze");
    return;
  }
  if (event.altKey && event.code === "KeyA") {
    event.preventDefault();
    ipcRenderer.send("lab:shortcut", "pick");
    return;
  }
  if (!cards || !["ArrowRight", "ArrowLeft"].includes(event.key)) return;
  if (
    origin.closest(
      "[role=tablist],[role=slider],[role=menu],[role=listbox],[role=toolbar],[role=grid],[role=tree],[role=radiogroup],video,audio,[data-uil-owned]",
    )
  )
    return;
  if (
    !event.altKey &&
    origin.closest("a,button,summary,[tabindex]:not([tabindex='-1'])")
  )
    return;
  event.preventDefault();
  ipcRenderer.send(
    "lab:shortcut",
    event.key === "ArrowLeft" ? "previous" : "next",
  );
});
