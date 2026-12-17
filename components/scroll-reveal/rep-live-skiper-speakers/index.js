const speakers = [
  [0, "ALEX JOHNSON", "(CEO & FOUNDER)", "right"],
  [2, "SARAH CHEN", "(CTO)", "left"],
  [5, "MARCUS RIVERA", "(LEAD DESIGNER)", "left"],
  [8, "EMILY WATSON", "(PRODUCT MANAGER)", "right"],
  [11, "DAVID KIM", "(SENIOR DEVELOPER)", "left"],
  [13, "LISA THOMPSON", "(MARKETING DIRECTOR)", "left"],
  [14, "JAMES WILSON", "(UX RESEARCHER)", "right"],
  [16, "RACHEL GREEN", "(DATA SCIENTIST)", "left"],
  [19, "MICHAEL BROWN", "(DEVOPS ENGINEER)", "left"],
  [22, "ANNA DAVIS", "(CONTENT STRATEGIST)", "left"],
  [25, "TOM ANDERSON", "(SALES MANAGER)", "left"],
  [27, "SOPHIE LEE", "(QA LEAD)", "left"],
  [28, "CHRIS TAYLOR", "(BACKEND DEVELOPER)", "right"],
  [30, "MAYA PATEL", "(FRONTEND DEVELOPER)", "left"],
  [33, "RYAN O'CONNOR", "(MOBILE DEVELOPER)", "left"],
  [36, "ZOE MARTINEZ", "(DESIGN SYSTEMS)", "right"],
  [39, "JORDAN SMITH", "(PRODUCT ANALYST)", "left"],
];
const main = document.querySelector("main");
main.innerHTML =
  "<section><aside>Scroll down to see effect</aside><header><h2>Speakers</h2><p>Oct 22, 2025</p></header><article></article></section>";
const grid = main.querySelector("article");
speakers.forEach(([cell, name, role, edge], i) => {
  const slot = document.createElement("div");
  slot.style.gridArea = `${1 + Math.floor(cell / 4)} / ${1 + (cell % 4)}`;
  slot.innerHTML = `<figure style="transform-origin:${edge} bottom"><img src="./assets/p_${i + 1}.png" alt="${name}"><figcaption><span>${name}</span><span>${role}</span></figcaption></figure>`;
  grid.append(slot);
});
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function update() {
  const { top, width } = grid.getBoundingClientRect();
  const side = width / 4;
  const travel = innerHeight + side;
  for (const [i, slot] of [...grid.children].entries()) {
    const y = top + Math.floor(speakers[i][0] / 4) * side;
    const enter = ((innerHeight - y) * 3.75) / travel - 0.5;
    const exit = (y + side) / (0.305 * travel);
    const scale = reduced.matches ? 1 : Math.max(0, Math.min(1, enter, exit));
    slot.firstChild.style.transform = `scale(${scale})`;
  }
}
main.addEventListener("scroll", update);
addEventListener("resize", update);
reduced.addEventListener("change", update);
update();
