export function mount(root) {
  root.classList.add("wheel-detent-picker");
  root.innerHTML = `<section><div><small>视频采集</small><h2>帧率</h2><p>滚动选择 · fps</p></div><div class="wheel" role="slider" aria-label="采集帧率" aria-orientation="vertical" aria-valuemin="24" aria-valuemax="120" tabindex="0"></div></section>`;

  const wheel = root.querySelector(".wheel"),
    values = [24, 25, 30, 50, 60, 120];
  const rows = values.map((value) => {
    const row = document.createElement("span");
    row.textContent = value;
    wheel.append(row);
    return row;
  });
  let position = 2,
    target = 2,
    frame,
    drag,
    last,
    time,
    speed,
    start;
  const clamp = (n) => Math.max(0, Math.min(values.length - 1, n));
  function paint() {
    rows.forEach((row, i) => {
      const d = i - position;
      row.style.transform =
        "translateY(" +
        d * 36 +
        "px) rotateX(" +
        Math.max(-75, Math.min(75, d * -22)) +
        "deg)";
      row.style.opacity = Math.max(0, 1 - Math.abs(d) * 0.36);
    });
    wheel.setAttribute("aria-valuenow", values[Math.round(clamp(position))]);
    wheel.setAttribute(
      "aria-valuetext",
      wheel.getAttribute("aria-valuenow") + " fps",
    );
  }
  function settle(n) {
    cancelAnimationFrame(frame);
    target = clamp(Math.round(n));
    function step() {
      position += (target - position) * 0.2;
      if (
        Math.abs(target - position) < 0.01 ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        position = target;
      paint();
      if (position !== target) frame = requestAnimationFrame(step);
    }
    step();
  }
  wheel.onwheel = (e) => {
    e.preventDefault();
    if (e.deltaY) settle(target + Math.sign(e.deltaY));
  };
  wheel.onkeydown = (e) => {
    const n = {
      ArrowUp: target - 1,
      ArrowDown: target + 1,
      Home: 0,
      End: values.length - 1,
    }[e.key];
    if (n !== undefined) {
      e.preventDefault();
      settle(n);
    }
  };
  wheel.onpointerdown = (e) => {
    if (drag != null || e.button !== 0) return;
    cancelAnimationFrame(frame);
    wheel.setPointerCapture(e.pointerId);
    drag = e.pointerId;
    start = last = e.clientY;
    time = performance.now();
    speed = 0;
    target = position;
  };
  wheel.onpointermove = (e) => {
    if (drag !== e.pointerId) return;
    const now = performance.now(),
      raw = target + (start - e.clientY) / 36;
    position = clamp(raw) + Math.tanh(raw - clamp(raw)) * 0.65;
    speed = (last - e.clientY) / 36 / Math.max(8, now - time);
    last = e.clientY;
    time = now;
    paint();
  };
  wheel.onlostpointercapture = (e) => {
    if (drag !== e.pointerId) return;
    drag = null;
    settle(position + (performance.now() - time < 100 ? speed * 110 : 0));
  };
  paint();
}
