const stack = document.createElement("section");
document.querySelector("main").append(stack);
for (const id of [13, 9, 20, 21, 25, 32]) {
  const panel = document.createElement("button");
  panel.innerHTML = `<img src="./assets/${id}.jpeg" alt="AarzooAly · ${id}"><span># 23</span>`;
  panel.setAttribute("aria-pressed", id === 9);
  function select() {
    for (const sibling of stack.children)
      sibling.setAttribute("aria-pressed", sibling === panel);
  }
  panel.onpointerenter = panel.onfocus = panel.onclick = select;
  stack.append(panel);
}
