const cities = [
  ["上海", "晴", 26, [26, 27, 28, 27, 25], 22, 28, "#447ab2", "#e9ab82"],
  ["伦敦", "微雨", 14, [14, 13, 13, 12, 11], 10, 15, "#384e69", "#90adb9"],
  ["雷克雅未克", "星夜", 3, [3, 2, 1, 0, -1], -2, 5, "#172343", "#536189"],
];
const icons = [
  '<circle cx="38" cy="38" r="17" fill="#ffe3a2"/>' +
    Array.from(
      { length: 8 },
      (_, i) =>
        '<path transform="rotate(' +
        i * 45 +
        ' 38 38)" d="M38 8v6" stroke="#ffe3a2" stroke-width="3" stroke-linecap="round"/>',
    ).join(""),
  '<path fill="#ebf3fb" d="M19 46a11 11 0 0 1-1-22 17 17 0 0 1 32-3 13 13 0 1 1 6 25Z"/><path d="m27 52-4 8m17-8-4 8m17-8-4 8" stroke="#a8ddff" stroke-width="4" stroke-linecap="round"/>',
  '<path fill="#fff2c3" d="M46 11A25 25 0 1 0 64 47 25 25 0 0 1 46 11Z"/><path fill="white" d="m58 14 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
];
export function mount(root) {
  root.classList.add("weather");
  root.innerHTML =
    cities
      .map(
        ([city, sky, temp, hours, low, high, a, b], i) =>
          `<article style="--a:${a};--b:${b}"><header>${city}<small>${sky} · H:${high}° L:${low}°</small></header><strong>${temp}°</strong><svg viewBox="0 0 76 76" aria-hidden="true">${icons[i]}</svg><section>${hours.map((t, j) => `<div>${12 + j}:00<i style="width:${28 + ((t - low) / (high - low)) * 55}%"></i><b>${t}°</b></div>`).join("")}</section></article>`,
      )
      .join("") +
    "<nav>" +
    cities.map(([city]) => `<button>${city}</button>`).join("") +
    "</nav>";
  const select = (n) =>
    root.querySelectorAll("article").forEach((el, i) => {
      el.inert = i !== n;
      el.style.opacity = +(i === n);
      root.querySelectorAll("button")[i].setAttribute("aria-pressed", i === n);
    });
  root
    .querySelectorAll("button")
    .forEach((b, i) => (b.onclick = () => select(i)));
  select(0);
}
