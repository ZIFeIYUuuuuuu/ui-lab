const stage = document.querySelector('main');
const params = new URLSearchParams(location.search);
const card = params.get('preview') === 'card';
document.body.classList.toggle('compact', card || params.get('embed') === '1');
document.body.classList.toggle('card', card);
document.querySelector('select').onchange = event => stage.dataset.tone = event.target.value;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const TWO_PI = Math.PI * 2;
const MAX_DPR = Math.min(devicePixelRatio, 2);
const clamp = (v,l,h) => Math.max(l,Math.min(h,v));
const lerp = (a,b,t) => a+(b-a)*t;
const dampFactor = (k,dt) => 1-Math.exp(-k*dt);
let phase=.12;
function createCell6() {
  const cell = document.getElementById('cell-6');
  const canvas = document.getElementById('canvas-6');
  const ctx = canvas.getContext('2d', { alpha: true });

  const RING_SEGS = 96;
  // Pre-allocated unit circle tables & scratch buffers (zero per-frame allocations)
  const unitCos = new Float32Array(RING_SEGS);
  const unitSin = new Float32Array(RING_SEGS);
  for (let i = 0; i < RING_SEGS; i++) {
    const a = (i / RING_SEGS) * TWO_PI;
    unitCos[i] = Math.cos(a);
    unitSin[i] = Math.sin(a);
  }
  const projX = new Float32Array(RING_SEGS);
  const projY = new Float32Array(RING_SEGS);
  const projZ = new Float32Array(RING_SEGS);

  let width = 2, height = 2;
  let pointerActive = false;
  let ptrTiltX = 0, ptrTiltY = 0;
  let curTiltX = 0, curTiltY = 0;

  function resize(targetW, targetH) {
    const rect = cell.getBoundingClientRect();
    width = Math.max(2, Math.round(targetW || rect.width * MAX_DPR));
    height = Math.max(2, Math.round(targetH || rect.height * MAX_DPR));
    canvas.width = width;
    canvas.height = height;
  }

  new ResizeObserver(() => { resize(); }).observe(cell);
  resize();

  cell.addEventListener('pointermove', (e) => {
    pointerActive = true;
    const rect = cell.getBoundingClientRect();
    ptrTiltY = (((e.clientX - rect.left) / rect.width) - 0.5) * 0.7;
    ptrTiltX = (((e.clientY - rect.top) / rect.height) - 0.5) * 0.7;
  });
  cell.addEventListener('pointerleave', () => { pointerActive = false; });

  function projectPoint(x, y, z, rx, ry, rz, focal, camZ, cx, cy, out) {
    // Rotate Z
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const x1 = x * cz - y * sz;
    const y1 = x * sz + y * cz;
    const z1 = z;
    // Rotate X
    const cxr = Math.cos(rx), sxr = Math.sin(rx);
    const y2 = y1 * cxr - z1 * sxr;
    const z2 = y1 * sxr + z1 * cxr;
    // Rotate Y
    const cyr = Math.cos(ry), syr = Math.sin(ry);
    const x3 = x1 * cyr + z2 * syr;
    const z3 = -x1 * syr + z2 * cyr;

    const persp = focal / Math.max(z3 + camZ, 60);
    out.x = cx + x3 * persp;
    out.y = cy + y2 * persp;
    out.z = z3;
    out.p = persp;
  }

  const tmpPt = { x: 0, y: 0, z: 0, p: 1 };

  function drawRingPass(passFront, radius, rx, ry, rz, focal, camZ, cx, cy, sc, pulseAngle, isPrimary) {
    // Compute projected ring vertices into pre-allocated typed arrays
    for (let i = 0; i < RING_SEGS; i++) {
      projectPoint(unitCos[i] * radius, unitSin[i] * radius, 0, rx, ry, rz, focal, camZ, cx, cy, tmpPt);
      projX[i] = tmpPt.x;
      projY[i] = tmpPt.y;
      projZ[i] = tmpPt.z;
    }

    for (let i = 0; i < RING_SEGS; i++) {
      const ni = (i + 1) % RING_SEGS;
      const zMid = (projZ[i] + projZ[ni]) * 0.5;
      if (passFront ? (zMid > 0) : (zMid <= 0)) continue;

      const depthAlpha = clamp(0.45 - (zMid / (radius * 2.2)) * 0.35, 0.10, 0.78);
      ctx.beginPath();
      ctx.moveTo(projX[i], projY[i]);
      ctx.lineTo(projX[ni], projY[ni]);
      ctx.lineWidth = (isPrimary ? 1.35 : 1.05) * sc;
      ctx.strokeStyle = isPrimary
        ? `rgba(222, 225, 232, ${(depthAlpha * 0.45).toFixed(3)})`
        : `rgba(148, 163, 184, ${(depthAlpha * 0.34).toFixed(3)})`;
      ctx.stroke();

      // Hairline graduation marks along primary equatorial ring
      if (isPrimary && (i % 4 === 0)) {
        const tx = projX[i] - cx;
        const ty = projY[i] - cy;
        const tl = Math.hypot(tx, ty) || 1;
        const tickLen = ((i % 12 === 0) ? 7.5 : 4.0) * sc;
        ctx.beginPath();
        ctx.moveTo(projX[i], projY[i]);
        ctx.lineTo(projX[i] + (tx / tl) * tickLen, projY[i] + (ty / tl) * tickLen);
        ctx.lineWidth = 1.0 * sc;
        ctx.strokeStyle = `rgba(201, 206, 215, ${(depthAlpha * 0.55).toFixed(3)})`;
        ctx.stroke();
      }
    }

    // Tapered glowing comet pulse racing along this orbital ring
    const trailCount = 18;
    const trailArc = 0.72;
    ctx.lineCap = 'round';
    for (let k = 0; k < trailCount; k++) {
      const f0 = k / trailCount;
      const f1 = (k + 1) / trailCount;
      const a0 = pulseAngle - f0 * trailArc;
      const a1 = pulseAngle - f1 * trailArc;

      projectPoint(Math.cos(a0) * radius, Math.sin(a0) * radius, 0, rx, ry, rz, focal, camZ, cx, cy, tmpPt);
      const x0 = tmpPt.x, y0 = tmpPt.y, z0 = tmpPt.z;
      projectPoint(Math.cos(a1) * radius, Math.sin(a1) * radius, 0, rx, ry, rz, focal, camZ, cx, cy, tmpPt);
      const x1 = tmpPt.x, y1 = tmpPt.y, z1 = tmpPt.z;

      const zMid = (z0 + z1) * 0.5;
      if (passFront ? (zMid > 0) : (zMid <= 0)) continue;

      const intensity = Math.pow(1 - f0, 2.0);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineWidth = (1.2 + 2.4 * intensity) * sc;
      const rC = Math.round(lerp(178, 255, intensity * intensity));
      const gC = Math.round(lerp(189, 255, intensity * intensity));
      const bC = Math.round(lerp(248, 255, intensity * intensity));
      ctx.strokeStyle = `rgba(${rC},${gC},${bC},${(intensity * 0.95).toFixed(3)})`;
      ctx.stroke();

      if (k === 0) {
        const headGlow = ctx.createRadialGradient(x0, y0, 0, x0, y0, 12 * sc);
        headGlow.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
        headGlow.addColorStop(0.4, 'rgba(200, 204, 212, 0.45)');
        headGlow.addColorStop(1, 'rgba(200, 204, 212, 0)');
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(x0, y0, 12 * sc, 0, TWO_PI);
        ctx.fill();
      }
    }
  }

  function renderAt(phase, dt, deterministic = false) {
    if (!deterministic) {
      curTiltX = lerp(curTiltX, pointerActive ? ptrTiltX : 0, dampFactor(8.0, dt));
      curTiltY = lerp(curTiltY, pointerActive ? ptrTiltY : 0, dampFactor(8.0, dt));
    }
    const tx = deterministic ? 0 : curTiltX;
    const ty = deterministic ? 0 : curTiltY;

    ctx.clearRect(0, 0, width, height);

    const sc = Math.min(width / 520,height / 360);
    const cx = width * 0.5;
    const cy = height * 0.5;
    const focal = 520 * sc;
    const camZ = 440 * sc;
    const a = phase * TWO_PI;

    // 3 harmonic rings with exact integer multiples of 2π per loop (1x, 2x, 1x)
    const r1 = 126 * sc;
    const r2 = 104 * sc;
    const r3 = 82 * sc;

    const rings = [
      { r: r1, rx: 1.12 + tx, ry: 0.25 + a * 1.0 + ty, rz: 0.18, pulse: a * 2.0, primary: true },
      { r: r2, rx: -0.78 + a * 1.0 + tx, ry: 0.92 + ty, rz: -0.45, pulse: -a * 2.0 + 1.2, primary: false },
      { r: r3, rx: 0.52 + tx, ry: -0.65 + a * 1.0 + ty, rz: 1.05, pulse: a * 3.0 + 2.4, primary: false }
    ];

    // Back-half of all 3 rings
    for (let i = 0; i < 3; i++) {
      const rg = rings[i];
      drawRingPass(false, rg.r, rg.rx, rg.ry, rg.rz, focal, camZ, cx, cy, sc, rg.pulse, rg.primary);
    }

    // Floating translucent cobalt-to-sky-blue core sphere
    const coreR = 26 * sc;
    const coreHalo = ctx.createRadialGradient(cx, cy, coreR * 0.2, cx, cy, coreR * 3.4);
    coreHalo.addColorStop(0, 'rgba(200, 204, 212, 0.36)');
    coreHalo.addColorStop(0.45, 'rgba(146, 152, 162, 0.15)');
    coreHalo.addColorStop(1, 'rgba(4, 5, 7, 0)');
    ctx.fillStyle = coreHalo;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 3.4, 0, TWO_PI);
    ctx.fill();

    const sphereGrad = ctx.createRadialGradient(
      cx - coreR * 0.34, cy - coreR * 0.34, coreR * 0.08,
      cx, cy, coreR
    );
    sphereGrad.addColorStop(0, '#e0f2fe');
    sphereGrad.addColorStop(0.32, '#c1c5cb');
    sphereGrad.addColorStop(0.75, '#616670');
    sphereGrad.addColorStop(1, '#202126');
    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, TWO_PI);
    ctx.fill();

    ctx.strokeStyle = 'rgba(222, 225, 232, 0.45)';
    ctx.lineWidth = 1.0 * sc;
    ctx.stroke();

    // Front-half of all 3 rings
    for (let i = 0; i < 3; i++) {
      const rg = rings[i];
      drawRingPass(true, rg.r, rg.rx, rg.ry, rg.rz, focal, camZ, cx, cy, sc, rg.pulse, rg.primary);
    }
  }

  return { canvas, resize, renderAt };
}

const instance = createCell6();

let lastMs = performance.now();
function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) * 0.001));
  lastMs = now;
  phase = (phase + (reduced.matches ? 0 : dt / 7)) % 1;
  instance.renderAt(phase, reduced.matches ? 1 : dt, false);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
