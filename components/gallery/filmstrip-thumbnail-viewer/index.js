const scenes = [
  ["拱廊", "Arcade", "#edbe9e", "#b9553d", "#74392f", 3],
  ["塔楼", "Tower", "#afc5cf", "#e4c387", "#695644", 1],
  ["中庭", "Atrium", "#dae1c2", "#719b82", "#304d48", 4],
  ["海岸", "Terrace", "#c0d7dc", "#da9671", "#865342", 2],
  ["回廊", "Loggia", "#dfc7ca", "#a87e9e", "#56435e", 5],
];
function architecture([, , sky, stone, shade, count]) {
  const arches = Array.from({ length: count }, (_, i) => {
    const x = 180 + (i * 260) / count,
      w = 190 / count;
    return `<path d="M${x} 200v-65a${w / 2} ${w / 2} 0 0 1 ${w} 0v65" fill="${shade}"/>`;
  }).join("");
  return `<svg viewBox="0 0 480 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="480" height="200" fill="${sky}"/><circle cx="93" cy="52" r="21" fill="#fff1cb"/><path d="M0 147 77 84l95 69 79-47 100 70H0" fill="${shade}" opacity=".25"/><path d="m0 157 480-29v72H0" fill="${stone}"/><path d="m118 79 55-27 279 18-40 21Z" fill="#ffe0bb"/><path d="m118 79 294 12v109H118Z" fill="${stone}"/><path d="m412 91 40-21v130h-40Z" fill="${shade}"/>${arches}<path d="m0 192 118-36v44H0" fill="#fff1d4" opacity=".55"/></svg>`;
}
export function mount(root) {
  root.classList.add("film");
  root.innerHTML =
    "<section>" +
    scenes
      .map(
        (s, i) =>
          `<figure>${architecture(s)}<figcaption><small>${s[1].toUpperCase()}</small>${s[0]}</figcaption></figure>`,
      )
      .join("") +
    '</section><nav aria-label="建筑插画">' +
    scenes
      .map((s) => `<button aria-label="${s[0]}">${architecture(s)}</button>`)
      .join("") +
    "</nav>";
  const buttons = [...root.querySelectorAll("button")],
    nav = root.querySelector("nav");
  let active = 0;
  function select(i) {
    active = i;
    root.querySelectorAll("figure").forEach((f, j) => {
      f.style.opacity = +(i === j);
      f.setAttribute("aria-hidden", i !== j);
    });
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const center = () =>
      nav.scrollTo({
        left:
          buttons[i].offsetLeft +
          (buttons[i].offsetWidth - nav.clientWidth) / 2,
        behavior: reduced ? "instant" : "smooth",
      });
    center();
    buttons[i].ontransitionend = () => {
      if (active === i) center();
    };
  }
  buttons.forEach((b, i) => (b.onclick = () => select(i)));
  root.ownerDocument.addEventListener("keydown", (e) => {
    if (
      !["ArrowRight", "ArrowLeft"].includes(e.key) ||
      (!root.contains(document.activeElement) &&
        document.activeElement !== document.body)
    )
      return;
    e.preventDefault();
    select(
      (active + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) %
        buttons.length,
    );
    buttons[active].focus({ preventScroll: true });
  });
  select(0);
}
