const frame = document.querySelector("main"),
  scene = frame.firstElementChild;
const nav = scene.querySelector("nav"),
  [bar, panel, veil] = nav.children,
  menus = [...frame.querySelectorAll("template")],
  links = [...bar.querySelectorAll("li")].slice(1, -1);
function show(i) {
  panel.replaceChildren(menus[i].content.cloneNode(true));
  panel.style.height = panel.firstElementChild.scrollHeight + "px";
  veil.style.opacity = 1;
  panel
    .querySelectorAll("ul")
    .forEach((list) =>
      [...list.children].forEach(
        (li, j) => (li.style.animationDelay = j * 24 + "ms"),
      ),
    );
}
function hide() {
  panel.style.height = "0px";
  veil.style.opacity = 0;
}
links.forEach((li, i) => {
  li.tabIndex = 0;
  li.onmouseenter = li.onfocus = li.onclick = () => show(i);
});
nav.onmouseleave = hide;
document.onkeydown = (e) => {
  if (e.key === "Escape") hide();
};
bar.querySelector("li:last-child span:last-child").onclick = () => {
  if (veil.style.opacity === "1") return hide();
  const list = document.createElement("div");
  list.style.cssText = "display:grid;gap:8px;font-size:22px;font-weight:600";
  links.forEach((link, i) => {
    const item = document.createElement("button");
    item.textContent = link.textContent;
    item.style.textAlign = "left";
    item.onclick = () => show(i);
    list.append(item);
  });
  panel.replaceChildren(list);
  panel.style.height = list.scrollHeight + "px";
  veil.style.opacity = 1;
};
scene.querySelector("img").onclick = hide;
