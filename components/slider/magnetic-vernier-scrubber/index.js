/* Adapted from Dinggao UI. Copyright (c) 2026 Vane. See LICENSE. */
(() => {
  function mountVernierScrubber(host, { onInput, value = 98.5 } = {}) {
    const min = 88,
      max = 108,
      steps = 200,
      spacing = 9;
    const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
    const stage = document.createElement("div");
    stage.className = "vernier-stage";
    const dial = document.createElement("div");
    dial.className = "vernier-dial";
    dial.tabIndex = 0;
    dial.setAttribute("role", "slider");
    dial.ariaLabel = "调谐频率";
    dial.setAttribute("aria-valuemin", min);
    dial.setAttribute("aria-valuemax", max);
    const readout = document.createElement("div");
    readout.className = "vernier-reading";
    const number = document.createElement("strong"),
      unit = document.createElement("span");
    unit.textContent = "MHz";
    readout.append(number, unit);
    const canvas = document.createElement("canvas"),
      ticks = document.createElement("canvas");
    canvas.ariaHidden = "true";
    dial.append(readout, canvas);
    stage.append(dial);
    host.append(stage);
    const ctx = canvas.getContext("2d"),
      ink = ticks.getContext("2d");
    const events = new AbortController(),
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const on = (el, name, fn, opts = {}) =>
      el.addEventListener(name, fn, { ...opts, signal: events.signal });
    let position = 0,
      velocity = 0,
      target = null,
      pointer = null,
      startX = 0,
      startValue = 0,
      lastX = 0,
      lastTime = 0;
    let width = 1,
      dpr = 1,
      frame = 0,
      lastFrame = 0,
      readValue = null;
    const height = 94;
    function publish() {
      const v = (min + Math.round(clamp(position, 0, steps)) * 0.1).toFixed(1);
      if (readValue === v) return;
      readValue = v;
      number.textContent = v;
      dial.setAttribute("aria-valuenow", v);
      dial.setAttribute("aria-valuetext", v + " MHz");
      onInput?.(Number(v));
    }
    function draw() {
      publish();
      ink.setTransform(dpr, 0, 0, dpr, 0, 0);
      ink.clearRect(0, 0, width, height);
      const cx = width / 2,
        mid = 43;
      const first = Math.max(0, Math.floor(position - cx / spacing) - 1);
      const end = Math.min(steps, Math.ceil(position + cx / spacing) + 1);
      const labels = [];
      for (let i = first; i <= end; i++) {
        const dx = (i - position) * spacing;
        const gauss = Math.exp((-dx * dx) / (2 * 46 * 46));
        const x = cx + dx + Math.sign(dx) * gauss * (1 - gauss) * 7.5;
        const major = i % 10 === 0,
          half = (major ? 14 : i % 5 === 0 ? 10 : 6) + gauss * 4;
        ink.fillStyle = major ? "#fff" : "#999";
        ink.fillRect(x - 0.7, mid - half, 1.4, half * 2);
        if (major) labels.push({ value: String(min + i / 10), x });
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(ticks, 0, 0, width, height);
      // Re-sample the painted scale through a raised cylindrical loupe.
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx - 32, 9, 64, 77, 16);
      ctx.clip();
      ctx.fillStyle = "#18191b";
      ctx.fillRect(cx - 32, 9, 64, 77);
      ctx.translate(cx, mid);
      ctx.scale(1.58, 1.15);
      ctx.translate(-cx, -mid);
      ctx.drawImage(ticks, 0, 0, width, height);
      ctx.restore();
      const glaze = ctx.createLinearGradient(cx - 32, 9, cx + 32, 86);
      glaze.addColorStop(0, "rgba(245,245,245,.53)");
      glaze.addColorStop(0.22, "rgba(245,245,245,.12)");
      glaze.addColorStop(0.67, "rgba(245,245,245,.05)");
      glaze.addColorStop(1, "rgba(245,245,245,.36)");
      ctx.beginPath();
      ctx.roundRect(cx - 32, 9, 64, 77, 16);
      ctx.fillStyle = glaze;
      ctx.fill();
      ctx.strokeStyle = "rgba(245,245,245,.72)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#ff5c28";
      ctx.fillRect(cx - 1, 4, 2, 58);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      for (const label of labels) {
        const proximity = Math.max(0, 1 - Math.abs(label.x - cx) / 40);
        ctx.font = (10 + 3 * proximity) + "px monospace";
        const inset = ctx.measureText(label.value).width / 2 + 2;
        if (label.x >= inset && label.x <= width - inset)
          ctx.fillText(label.value, label.x, mid + 29);
      }
    }
    function resize() {
      width = canvas.clientWidth;
      dpr = Math.min(devicePixelRatio, 2);
      canvas.width = ticks.width = Math.max(1, Math.round(width * dpr));
      canvas.height = ticks.height = Math.round(height * dpr);
      draw();
    }
    function snap() {
      const major = Math.round(position / 10) * 10;
      return clamp(
        Math.abs(major - position) < 2.8 ? major : Math.round(position),
        0,
        steps,
      );
    }
    function animate(now) {
      frame = 0;
      const dt = Math.min(0.025, (now - lastFrame) / 1000);
      lastFrame = now;
      if (motion.matches) {
        position = snap();
        target = null;
        velocity = 0;
        draw();
        return;
      }
      if (position < 0 || position > steps) target = clamp(position, 0, steps);
      if (target === null && Math.abs(velocity) < 8) target = snap();
      if (target === null) velocity *= Math.exp(-5.2 * dt);
      else velocity += ((target - position) * 255 - velocity * 26) * dt;
      position += velocity * dt;
      if (
        target !== null &&
        Math.abs(position - target) < 0.008 &&
        Math.abs(velocity) < 0.08
      ) {
        position = target;
        target = null;
        velocity = 0;
        draw();
        return;
      }
      draw();
      frame = requestAnimationFrame(animate);
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      velocity = 0;
      target = null;
    }
    function setValue(v) {
      if (!Number.isFinite(v)) throw TypeError("Expected a finite frequency");
      stop();
      position = clamp(Math.round((v - min) * 10), 0, steps);
      draw();
    }
    on(dial, "pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      stop();
      pointer = e.pointerId;
      dial.setPointerCapture(pointer);
      dial.focus({ preventScroll: true });
      startX = lastX = e.clientX;
      startValue = position;
      lastTime = e.timeStamp;
    });
    on(dial, "pointermove", (e) => {
      if (pointer !== e.pointerId) return;
      const raw = startValue + (startX - e.clientX) / spacing,
        bound = clamp(raw, 0, steps);
      position =
        bound +
        Math.sign(raw - bound) *
          10 *
          (1 - Math.exp(-Math.abs(raw - bound) / 20));
      const elapsed = clamp((e.timeStamp - lastTime) / 1000, 0.008, 0.12);
      velocity = clamp(
        0.38 * velocity + (0.62 * (lastX - e.clientX)) / spacing / elapsed,
        -160,
        160,
      );
      lastTime = e.timeStamp;
      lastX = e.clientX;
      draw();
    });
    function release(e) {
      if (pointer !== e.pointerId) return;
      pointer = null;
      if (e.timeStamp - lastTime > 85 || e.type !== "pointerup") velocity = 0;
      lastFrame = performance.now();
      frame = requestAnimationFrame(animate);
    }
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
      on(dial, name, release);
    on(
      dial,
      "wheel",
      (e) => {
        if (pointer !== null || e.ctrlKey) return;
        e.preventDefault();
        const delta =
          Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        setValue(Number(readValue) + 0.1 * Math.sign(delta));
      },
      { passive: false },
    );
    on(dial, "keydown", (e) => {
      const changes = {
        ArrowRight: 0.1,
        ArrowUp: 0.1,
        ArrowLeft: -0.1,
        ArrowDown: -0.1,
        PageUp: 1,
        PageDown: -1,
      };
      if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        setValue(e.key === "Home" ? min : max);
      }
      if (Object.hasOwn(changes, e.key)) {
        e.preventDefault();
        setValue(Number(readValue) + changes[e.key]);
      }
    });
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    setValue(value);
    resize();
    return {
      setValue,
      get value() {
        return Number(readValue);
      },
      setTheme(v) {
        stage.dataset.theme = v === true ? "light" : v;
        draw();
      },
      destroy() {
        stop();
        observer.disconnect();
        events.abort();
        stage.remove();
      },
    };
  }
  window.mountVernierScrubber = mountVernierScrubber;
})();
