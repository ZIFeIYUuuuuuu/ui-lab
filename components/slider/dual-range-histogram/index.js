export function mount(root, counts, { min, max, start }) {
  root.innerHTML =
    '<div class="bins" aria-hidden="true"></div><div class="range"></div><div class="ends"></div>';
  const [bins, range, ends] = root.children;
  const peak = Math.max(1, ...counts);
  counts.forEach((n) => {
    const bar = document.createElement("i");
    bar.style.height = (100 * n) / peak + "%";
    bins.append(bar);
  });
  for (const n of [min, max]) {
    const label = document.createElement("span");
    label.textContent = "¥" + n;
    ends.append(label);
  }
  const slider = noUiSlider.create(range, {
    start,
    range: { min, max },
    step: 1,
    connect: true,
    handleAttributes: [{ "aria-label": "最低价" }, { "aria-label": "最高价" }],
    tooltips: [true, true],
    format: {
      to: (n) => "¥" + Math.round(n),
      from: (s) => Number(String(s).replace("¥", "")),
    },
  });
  function update() {
    const [low, high] = slider.get(true);
    [...bins.children].forEach((bar, i) => {
      const price = min + ((max - min) * (i + 0.5)) / counts.length;
      bar.classList.toggle("active", price >= low && price <= high);
    });
    const tips = slider.getTooltips();
    tips[0].hidden = false;
    tips[1].textContent = "¥" + high;
    if (
      ((high - low) / (max - min)) * range.clientWidth <
      (tips[0].offsetWidth + tips[1].offsetWidth) / 2 + 5
    ) {
      tips[0].hidden = true;
      tips[1].textContent = "¥" + low + "–" + high;
    }
    for (const tip of tips) {
      tip.style.marginLeft = "";
      if (tip.hidden) continue;
      const box = tip.getBoundingClientRect(),
        bounds = root.getBoundingClientRect();
      tip.style.marginLeft =
        Math.max(0, bounds.left - box.left) -
        Math.max(0, box.right - bounds.right) +
        "px";
    }
  }
  slider.on("update", update);
  const observer = new ResizeObserver(update);
  observer.observe(range);
  return () => {
    observer.disconnect();
    slider.destroy();
  };
}
