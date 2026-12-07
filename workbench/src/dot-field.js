const clamp = (number, min, max) => Math.max(min, Math.min(max, number));
const bell = (distance) => Math.exp(-distance * distance);
function smooth(from, to, value) {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}

// A regular lattice follows one folded surface. Projecting the rows compresses
// their spacing at the folds, so the highlights come from the dots themselves.
function ridge(u) {
  return 0.36 * Math.sin(2.2 * u + 0.18) - 0.13 * u;
}
function elevation(u, v) {
  const offset = v - ridge(u);
  const crest = (0.71 + 0.16 * Math.cos(1.6 * u)) * bell(offset / 0.34);
  const trough = 0.37 * bell((offset + 0.43) / 0.37);
  return (
    crest - trough + 0.19 * Math.sin(2.7 * u + 3.1 * v + 0.2) + 0.15 * u * v
  );
}

function makeSurface(width, height, stacked) {
  const cx = width * (stacked ? 0.58 : 0.745);
  const cy = height * (stacked ? 0.355 : 0.53);
  const sx = stacked ? width * 0.48 : Math.min(width * 0.32, height * 0.73);
  const sy = stacked
    ? Math.min(width * 0.39, height * 0.23)
    : Math.min(width * 0.222, height * 0.39);
  const spacing = stacked ? 3.9 : Math.max(4.9, width / 305);
  const du = spacing / sx;
  const dv = spacing / sy;
  const points = [];
  for (let v = -1.23; v < 1.28; v += dv) {
    for (let u = -cx / sx - 0.35; u < (width - cx) / sx + 0.4; u += du) {
      const z = elevation(u, v);
      const x =
        cx + sx * (u + 0.19 * v + 0.047 * z + 0.026 * Math.sin(3 * v + u));
      const y =
        cy + sy * (0.95 * v - 0.94 * z + 0.16 * u - 0.07 * Math.sin(3 * u + v));
      if (x < -40 || x > width + 40 || y < -40 || y > height + 40) continue;

      const dvz = (elevation(u, v + 0.009) - z) / 0.009;
      const duz = (elevation(u + 0.009, v) - z) / 0.009;
      const normalLight = Math.max(
        0,
        (0.85 - 0.31 * duz + 0.56 * dvz) / Math.hypot(1, dvz, duz),
      );
      const envelope = Math.exp(
        -0.72 * ((u - 0.04) / 1.09) ** 4 - 1.05 * (v / 1.0) ** 4,
      );
      const offset = v - ridge(u);
      const seam = bell((offset + 0.095) / 0.145);
      const lowerFold =
        bell((offset - 0.59) / 0.21) * (0.58 + 0.42 * Math.cos(2.1 * u + 0.3));
      const ink = clamp(
        envelope *
          (0.035 + 0.31 * normalLight ** 2 + 0.85 * seam + 0.28 * lowerFold),
        0,
        1,
      );
      points.push({
        x,
        y,
        ink,
        phase: u * 2.1 + v * 2.8,
        amplitude: 3 + 9 * envelope,
        size: spacing * (0.205 + 0.22 * ink),
        along: ((x - cx) / sx) * 0.67 - ((y - cy) / sy) * 0.34,
        openingMask: bell((y - cy + (x - cx) * 0.38) / (sy * 0.58)),
      });
    }
  }
  return points;
}

function activateField(hero, canvas) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const introStart =
    hero.querySelector("h1").getAnimations()[0]?.startTime ?? performance.now();
  let intro =
    document.documentElement.classList.contains("intro-playing") &&
    !reduced.matches;
  let width = 0,
    height = 0,
    density = 0;
  let points = [];
  let strokes = [];
  let lastPointer = null;
  let frame = 0;
  let visible = true;
  const wakeDuration = 560;
  const palette = Array.from({ length: 32 }, (_, index) => {
    const gray = Math.round(13 + (234 * index) / 31);
    return "rgb(" + gray + "," + gray + "," + gray + ")";
  });

  function requestFrame() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(paint);
  }

  function paint(now) {
    frame = 0;
    const seconds = (now - introStart) / 1000;
    if (seconds >= 1.42 || reduced.matches) intro = false;
    const exposure = intro ? 0.08 + 0.92 * smooth(0.22, 1.4, seconds) : 1;
    const waveHead = -0.62 + 1.5 * smooth(0.23, 1.39, seconds);
    const waveStrength = intro
      ? smooth(0.18, 0.39, seconds) * (1 - smooth(1.04, 1.4, seconds))
      : 0;
    strokes = strokes.filter((stroke) => now - stroke.time < wakeDuration);
    for (const stroke of strokes)
      stroke.weight = 1 - smooth(15, wakeDuration, now - stroke.time);

    context.clearRect(0, 0, width, height);
    const paths = palette.map(() => new Path2D());
    for (const point of points) {
      const drift = reduced.matches
        ? 0
        : Math.sin(point.phase + seconds * 0.66) * point.amplitude;
      let x = point.x + drift * 0.44,
        y = point.y + drift;
      const crest = waveStrength
        ? bell((point.along - waveHead) / 0.18) *
          point.openingMask *
          waveStrength
        : 0;
      let pressure = 0,
        pushX = 0,
        pushY = 0;
      for (const stroke of strokes) {
        if (
          x < stroke.left ||
          x > stroke.right ||
          y < stroke.top ||
          y > stroke.bottom
        )
          continue;
        const relX = x - stroke.ax,
          relY = y - stroke.ay;
        const t = clamp(
          (relX * stroke.dx + relY * stroke.dy) * stroke.inverseLength,
          0,
          1,
        );
        const offsetX = relX - t * stroke.dx,
          offsetY = relY - t * stroke.dy;
        const falloff =
          1 - (offsetX * offsetX + offsetY * offsetY) / stroke.radiusSquared;
        if (falloff <= 0) continue;
        const strength = falloff * falloff * stroke.weight;
        if (strength > pressure) {
          pressure = strength;
          pushX = stroke.shiftX * strength;
          pushY = stroke.shiftY * strength;
        }
      }
      const ink = clamp(
        point.ink * exposure + crest * 0.8 + pressure * 0.3,
        0,
        1,
      );
      const shade = Math.round(ink * (palette.length - 1));
      if (!shade) continue;
      x += crest * 9 + pushX;
      y += -crest * 24 + pushY;
      const size =
        point.size * (0.9 + 0.1 * exposure + 0.24 * crest + 0.1 * pressure);
      paths[shade].rect(x - size / 2, y - size / 2, size, size);
    }
    for (let shade = 1; shade < paths.length; shade++) {
      context.fillStyle = palette[shade];
      context.fill(paths[shade]);
    }
    if (!reduced.matches || intro || strokes.length) requestFrame();
  }

  function resize() {
    const nextWidth = hero.clientWidth,
      nextHeight = hero.clientHeight;
    const nextDensity = Math.min(window.devicePixelRatio || 1, 2);
    if (width === nextWidth && height === nextHeight && density === nextDensity)
      return;
    width = nextWidth;
    height = nextHeight;
    density = nextDensity;
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    context.setTransform(density, 0, 0, density, 0, 0);
    const layout = getComputedStyle(hero)
      .getPropertyValue("--field-layout")
      .trim();
    points = makeSurface(width, height, layout === "stacked");
    strokes = [];
    lastPointer = null;
    requestFrame();
  }

  function follow(event) {
    if (reduced.matches || !visible || !event.isPrimary) return;
    const rect = hero.getBoundingClientRect();
    const x = event.clientX - rect.left,
      y = event.clientY - rect.top;
    const time = performance.now();
    if (lastPointer && lastPointer.id === event.pointerId) {
      const dx = x - lastPointer.x,
        dy = y - lastPointer.y;
      const length = Math.hypot(dx, dy);
      if (length < 2) return;
      const speed = Math.min(1, length / Math.max(12, time - lastPointer.time));
      const radius = Math.min(width * 0.23, 58 + 39 * speed);
      const distance = (8 + 27 * speed) / length;
      strokes.push({
        ax: lastPointer.x,
        ay: lastPointer.y,
        dx,
        dy,
        time,
        inverseLength: 1 / (length * length),
        radiusSquared: radius * radius,
        shiftX: dx * distance,
        shiftY: dy * distance,
        left: Math.min(lastPointer.x, x) - radius,
        right: Math.max(lastPointer.x, x) + radius,
        top: Math.min(lastPointer.y, y) - radius,
        bottom: Math.max(lastPointer.y, y) + radius,
      });
      if (strokes.length > 14) strokes.shift();
      requestFrame();
    }
    lastPointer = { x, y, time, id: event.pointerId };
  }

  hero.addEventListener("pointermove", follow, { passive: true });
  for (const eventType of ["pointerleave", "pointercancel", "pointerup"]) {
    hero.addEventListener(eventType, () => {
      lastPointer = null;
    });
  }
  new ResizeObserver(resize).observe(hero);
  window.addEventListener("resize", resize, { passive: true });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) requestFrame();
    else lastPointer = null;
  }).observe(hero);
  reduced.addEventListener("change", () => {
    strokes = [];
    lastPointer = null;
    intro = false;
    requestFrame();
  });
  document.addEventListener("visibilitychange", () => {
    lastPointer = null;
    if (!document.hidden) requestFrame();
  });
  resize();
}

const hero = document.querySelector(".hero");
activateField(hero, hero.querySelector("canvas"));

const product = document.querySelector(".product");
if ("IntersectionObserver" in window) {
  product.classList.add("reveal-ready");
  const appear = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      product.classList.add("in-view");
      appear.disconnect();
    },
    { threshold: 0.08 },
  );
  appear.observe(product);
}
