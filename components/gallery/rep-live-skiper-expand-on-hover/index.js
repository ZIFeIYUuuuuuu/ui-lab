const row = document.querySelector("main");
function activate(panel) {
  for (const item of row.children)
    item.setAttribute("aria-pressed", String(item === panel));
}
for (const id of [13, 32, 20, 21, 19, 1, 2, 3, 4]) {
  const panel = document.createElement("button");
  const img = new Image();
  img.alt = `Artwork ${id} by AarzooAly`;
  img.src = new URL(`./assets/${id}.jpeg`, import.meta.url).href;
  panel.append(img);
  row.append(panel);
  for (const event of ["pointerenter", "focus", "click"])
    panel.addEventListener(event, () => activate(panel));
}
activate(row.children[1]);
