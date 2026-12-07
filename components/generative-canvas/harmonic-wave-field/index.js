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

  const COLS = 22;
  const ROWS = 18;
  const TOTAL = COLS * ROWS;

  // Pre-allocated typed arrays (zero per-frame heap allocations)
  const baseX = new Float32Array(TOTAL);
  const baseZ = new Float32Array(TOTAL);
  const baseDist = new Float32Array(TOTAL);

  for (let r = 0; r < ROWS; r++) {
    const nz = (r / (ROWS - 1)) * 2 - 1; // -1 (far) .. +1 (near)
    for (let c = 0; c < COLS; c++) {
      const nx = (c / (COLS - 1)) * 2 - 1;
      const idx = r * COLS + c;
      baseX[idx] = nx * 285;
      baseZ[idx] = nz * 230;
      baseDist[idx] = Math.hypot(nx * 1.15, nz * 1.05);
    }
  }

  let width = 2, height = 2;
  let pointerActive = false;
  let ptrNX = 0, ptrNZ = 0;
  let curPtrNX = 0, curPtrNZ = 0;
  let hoverBlend = 0;

  function resize(targetW, targetH) {
    const rect = cell.getBoundingClientRect();
    width = Math.max(2, Math.round(targetW || rect.width * MAX_DPR));
    height = Math.max(2, Math.round(targetH || rect.height * MAX_DPR));
    canvas.width = width;
    canvas.height = height;
  }

  new ResizeObserver(() => { resize(); }).observe(cell);
  resize();

  let pulseTime = -Infinity, pulseX = 0, pulseZ = 0;
  cell.addEventListener("pointerdown", e => { updatePointer(e); pulseTime = performance.now(); pulseX = ptrNX * 260; pulseZ = ptrNZ * 200; });
  function updatePointer(e) {
    const rect = cell.getBoundingClientRect();
    ptrNX = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    ptrNZ = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
  }

  cell.addEventListener('pointerenter', (e) => { pointerActive = true; updatePointer(e); });
  cell.addEventListener('pointermove', (e) => { pointerActive = true; updatePointer(e); });
  cell.addEventListener('pointerleave', () => { pointerActive = false; });

  function renderAt(phase, dt, deterministic = false) {
    if (!deterministic) {
      hoverBlend = lerp(hoverBlend, pointerActive ? 1 : 0, dampFactor(7.0, dt));
      curPtrNX = lerp(curPtrNX, ptrNX, dampFactor(10.0, dt));
      curPtrNZ = lerp(curPtrNZ, ptrNZ, dampFactor(10.0, dt));
    }
    const hAmt = deterministic ? 0 : hoverBlend;

    ctx.clearRect(0, 0, width, height);

    const sc = Math.min(width / 640, height / 360);
    const cx = width * 0.5;
    const cy = height * 0.57;

    const fov = 470 * sc;
    const camDist = 370 * sc;
    const pitch = 0.64 + (hAmt * curPtrNZ * 0.08);
    const yaw = hAmt * curPtrNX * 0.14;
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);

    const aLoop = phase * TWO_PI;
    const age = (performance.now() - pulseTime) / 1000;
    const wellX = curPtrNX * 260;
    const wellZ = curPtrNZ * 200;

    // Render back-to-front (row 0 = far, row ROWS-1 = near) for crisp natural depth layering
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const x0 = baseX[idx];
        const z0 = baseZ[idx];
        const dist = baseDist[idx];

        // Seamless closed-loop concentric harmonic wave + subtle secondary harmonic
        const wPrimary = Math.sin(dist * 4.4 - aLoop * 2.0);
        const wSecondary = 0.32 * Math.cos((x0 * 0.011 + z0 * 0.009) + aLoop * 1.0);
        let y0 = -(wPrimary * 34.0 + wSecondary * 18.0);

        if (age < 2 && !reduced.matches) {
          const front = (Math.hypot(x0-pulseX,z0-pulseZ)-age*230)/42;
          y0 -= 32*Math.cos(front*2)*Math.exp(-front*front-age*1.6);
        }
        // Interactive localized magnetic light well
        let wellLift = 0;
        if (hAmt > 0.01) {
          const md = Math.hypot(x0 - wellX, z0 - wellZ) / 115;
          wellLift = Math.exp(-md * md * 1.5) * hAmt;
          y0 -= wellLift * 36.0;
        }

        // Apply yaw + pitch 3D rotation
        const rx = x0 * cosY + z0 * sinY;
        const rz1 = -x0 * sinY + z0 * cosY;

        const ry = y0 * cosP - rz1 * sinP;
        const rz = y0 * sinP + rz1 * cosP;

        const zDepth = (rz * sc) + camDist;
        if (zDepth < 40 * sc) continue;

        const persp = fov / zDepth;
        const sx = cx + (rx * sc) * persp;
        const sy = cy + (ry * sc) * persp;

        // Depth-based fog attenuation fading distant rows cleanly into #050608
        const depthNorm = clamp(1.0 - (zDepth - 140 * sc) / (460 * sc), 0.05, 1.0);
        const fog = Math.pow(depthNorm, 1.45);

        // Wave-crest illumination (0..1)
        const crest = clamp((-y0 + 36.0) / 80.0 + wellLift * 0.45, 0, 1);
        const dotR = (1.15 + crest * 2.15) * persp * sc;

        // Subtle glowing halo on elevated wave crests
        if (crest > 0.56 && fog > 0.22) {
          const glowStrength = (crest - 0.56) / 0.44;
          const haloR = dotR * 3.4;
          const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, haloR);
          halo.addColorStop(0, `rgba(200, 204, 212, ${(glowStrength * fog * 0.42).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(200, 204, 212, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy, haloR, 0, TWO_PI);
          ctx.fill();
        }

        // Color transition from slate-blue troughs -> sky-blue (#c1c5cb) -> luminous ice (#e0f2fe)
        const rCol = Math.round(lerp(178, 224, Math.pow(crest, 2.2)));
        const gCol = Math.round(lerp(184, 242, Math.pow(crest, 1.3)));
        const bCol = Math.round(lerp(195, 254, crest));
        const alpha = clamp((0.20 + crest * 0.80) * fog, 0.04, 1.0);

        ctx.fillStyle = `rgba(${rCol},${gCol},${bCol},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.7, dotR), 0, TWO_PI);
        ctx.fill();
      }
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
