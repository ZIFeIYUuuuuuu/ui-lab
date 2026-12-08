export function mount(root) {
  root.classList.add("spark-stage");
  root.innerHTML =
    '<canvas tabindex="0" role="button" aria-label="点击或按空格释放火花"></canvas><span>点击任意位置</span><nav aria-label="火花设置"></nav>';
  const canvas = root.firstChild,
    ctx = canvas.getContext("2d"),
    nav = root.lastChild;
  let color = "#f4f6ff",
    count = 10,
    bursts = [],
    frame;
  function draw(now) {
    ctx.clearRect(0, 0, root.clientWidth, root.clientHeight);
    bursts = bursts.filter((b) => now - b.time < b.duration);
    for (const b of bursts) {
      const t = Math.max(0, (now - b.time) / b.duration),
        travel = 1 - (1 - t) ** 3;
      ctx.fillStyle = b.color;
      ctx.globalAlpha = (1 - t) ** 1.6;
      for (const ray of b.rays) {
        const radius = b.quiet ? 2 : 2 + ray.length * travel;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(ray.angle);
        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.lineTo(radius + 3, 1.2 * (1 - t));
        ctx.lineTo(radius + (b.quiet ? 2 : 10) * (1 - t), 0);
        ctx.lineTo(radius + 3, -1.2 * (1 - t));
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    frame = bursts.length ? requestAnimationFrame(draw) : 0;
  }
  function burst(x, y) {
    root.querySelector("span").hidden = true;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches,
      offset = Math.random() * Math.PI;
    bursts.push({
      x,
      y,
      color,
      time: performance.now(),
      quiet,
      duration: quiet ? 160 : 430,
      rays: Array.from({ length: count }, (_, i) => ({
        angle: offset + (2 * Math.PI * i) / count,
        length: 27 + Math.random() * 19,
      })),
    });
    if (!frame) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => {
    const d = devicePixelRatio;
    canvas.width = root.clientWidth * d;
    canvas.height = root.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }).observe(root);
  canvas.onpointerdown = (e) => {
    const box = canvas.getBoundingClientRect();
    burst(e.clientX - box.left, e.clientY - box.top);
  };
  canvas.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      burst(root.clientWidth / 2, root.clientHeight / 2);
    }
  };
  for (const [i, label] of ["冷白", "琥珀橘", "冰青"].entries()) {
    const button = document.createElement("button"),
      tone = ["#f4f6ff", "#ffb668", "#95ebf3"][i];
    button.textContent = "● " + label;
    button.style.color = tone;
    button.setAttribute("aria-pressed", i === 0);
    button.onclick = () => {
      nav
        .querySelector("[aria-pressed=true]")
        .setAttribute("aria-pressed", false);
      button.setAttribute("aria-pressed", true);
      color = tone;
    };
    nav.append(button);
  }
  nav.insertAdjacentHTML(
    "beforeend",
    '<button aria-label="减少火花">−</button><output>10</output><button aria-label="增加火花">＋</button>',
  );
  const [minus, output, plus] = Array.from(nav.children).slice(-3);
  function adjust(delta) {
    count += delta;
    output.value = count;
    minus.disabled = count === 8;
    plus.disabled = count === 12;
  }
  minus.onclick = () => adjust(-1);
  plus.onclick = () => adjust(1);
}
