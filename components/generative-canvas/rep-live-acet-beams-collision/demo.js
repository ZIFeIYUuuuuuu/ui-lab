const main = document.querySelector("main"),
  reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
function fit() {
  main.style.setProperty(
    "--fit",
    Math.min(
      innerWidth / main.offsetWidth,
      innerHeight / main.offsetHeight,
      1.5,
    ),
  );
}
fit();
window.addEventListener("resize", fit);
const drift = new URLSearchParams(location.search).has("diagonal") ? 90 : 0;
function spark(x) {
  for (let j = 0; j <= 20; j++) {
    const dot = document.createElement(j ? "span" : "b");
    dot.style.left = x - (j ? 2 : 20) + "px";
    main.append(dot);
    const tx = Math.random() * 160 - 80,
      ty = -Math.random() * 145;
    dot.animate(
      j
        ? [
            { transform: "none", opacity: 1 },
            { transform: "translate(" + tx + "px," + ty + "px)", opacity: 0 },
          ]
        : [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }],
      { duration: j ? 500 + Math.random() * 1000 : 700, easing: "ease-out" },
    ).onfinish = () => dot.remove();
  }
}
for (const [x, h, duration, delay] of [
  [10, 56, 7000, 2000],
  [600, 56, 3000, 4000],
  [100, 24, 7000, 0],
  [400, 56, 5000, 3000],
  [800, 80, 11000, 0],
  [1000, 48, 4000, 0],
  [1200, 24, 6000, 2200],
]) {
  const beam = document.createElement("i");
  main.append(beam);
  beam.style.left = x + "px";
  beam.style.height = h + "px";
  if (reduced) {
    beam.style.bottom = ((x * 7) % 590) + "px";
    continue;
  }
  function drop(wait) {
    beam.animate(
      [
        {
          transform:
            "translate(" +
            -drift +
            "px," +
            (h - 760) +
            "px) rotate(" +
            Math.atan2(-drift, 760 - h) +
            "rad)",
        },
        {
          transform:
            "translate(0,0) rotate(" + Math.atan2(-drift, 760 - h) + "rad)",
        },
      ],
      {
        duration: (duration * (760 - h)) / 2000,
        delay: wait,
        fill: "backwards",
      },
    ).onfinish = () => {
      spark(x);
      drop(1200 + delay);
    };
  }
  drop(delay);
}
