/*
MIT License

Copyright (c) 2024 Eduardo Calvo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import React, { useEffect, useState, useMemo, useRef } from "react";
import { useReducedMotion, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
const MAX_DPR = 2;
const CHANNELS = 4;
const MAX_CHANNEL = 255;
const BAYER_SIZE = 8;
const BAYER_DIVISOR = BAYER_SIZE * BAYER_SIZE;
const LUMA_R = 0.2126;
const LUMA_G = 0.7152;
const LUMA_B = 0.0722;
const REVEAL_DURATION_S = 0.6;
const REVEAL_EASE = [0.23, 1, 0.32, 1];
const HIDDEN_CLIP = "inset(0% 0% 100% 0%)";
const VISIBLE_CLIP = "inset(0% 0% 0% 0%)";
const BAYER_MATRIX = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
  52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7,
  39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];
const FLOYD_STEINBERG_KERNEL = [
  {
    dx: 1,
    dy: 0,
    weight: 7 / 16,
  },
  {
    dx: -1,
    dy: 1,
    weight: 3 / 16,
  },
  {
    dx: 0,
    dy: 1,
    weight: 5 / 16,
  },
  {
    dx: 1,
    dy: 1,
    weight: 1 / 16,
  },
];
const ATKINSON_WEIGHT = 1 / 8;
const ATKINSON_KERNEL = [
  {
    dx: 1,
    dy: 0,
    weight: ATKINSON_WEIGHT,
  },
  {
    dx: 2,
    dy: 0,
    weight: ATKINSON_WEIGHT,
  },
  {
    dx: -1,
    dy: 1,
    weight: ATKINSON_WEIGHT,
  },
  {
    dx: 0,
    dy: 1,
    weight: ATKINSON_WEIGHT,
  },
  {
    dx: 1,
    dy: 1,
    weight: ATKINSON_WEIGHT,
  },
  {
    dx: 0,
    dy: 2,
    weight: ATKINSON_WEIGHT,
  },
];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const buildRamp = (stops, levels) => {
  if (stops.length === 1) {
    return Array.from(
      {
        length: levels,
      },
      () => stops[0],
    );
  }
  const lastStop = stops.length - 1;
  const lastLevel = levels - 1;
  return Array.from(
    {
      length: levels,
    },
    (_unused, index) => {
      const position = (index / lastLevel) * lastStop;
      const lower = Math.floor(position);
      const upper = Math.min(lastStop, lower + 1);
      const mix = position - lower;
      const from = stops[lower];
      const to = stops[upper];
      return [
        Math.round(from[0] + (to[0] - from[0]) * mix),
        Math.round(from[1] + (to[1] - from[1]) * mix),
        Math.round(from[2] + (to[2] - from[2]) * mix),
      ];
    },
  );
};
const readLuminance = (data) => {
  const values = new Float32Array(data.length / CHANNELS);
  for (let index = 0; index < values.length; index++) {
    const offset = index * CHANNELS;
    values[index] =
      (data[offset] * LUMA_R + data[offset + 1] * LUMA_G + data[offset + 2] * LUMA_B) / MAX_CHANNEL;
  }
  return values;
};
const diffuse = (values, gridWidth, gridHeight, levels, kernel) => {
  const steps = levels - 1;
  const quantised = new Uint8Array(values.length);
  for (let y = 0; y < gridHeight; y++) {
    for (let x = 0; x < gridWidth; x++) {
      const index = y * gridWidth + x;
      const original = values[index];
      const level = clamp(Math.round(original * steps), 0, steps);
      quantised[index] = level;
      const error = original - level / steps;
      for (const tap of kernel) {
        const nx = x + tap.dx;
        const ny = y + tap.dy;
        if (nx < 0 || nx >= gridWidth || ny >= gridHeight) {
          continue;
        }
        values[ny * gridWidth + nx] += error * tap.weight;
      }
    }
  }
  return quantised;
};
const quantiseOrdered = (values, gridWidth, levels, ordered) => {
  const steps = levels - 1;
  const quantised = new Uint8Array(values.length);
  for (let index = 0; index < values.length; index++) {
    let value = values[index];
    if (ordered) {
      const x = index % gridWidth;
      const y = Math.floor(index / gridWidth);
      const cell = BAYER_MATRIX[(y % BAYER_SIZE) * BAYER_SIZE + (x % BAYER_SIZE)];
      value += ((cell + 0.5) / BAYER_DIVISOR - 0.5) / steps;
    }
    quantised[index] = clamp(Math.round(value * steps), 0, steps);
  }
  return quantised;
};
const applyRamp = (data, quantised, ramp) => {
  for (let index = 0; index < quantised.length; index++) {
    const offset = index * CHANNELS;
    const tone = ramp[quantised[index]];
    data[offset] = tone[0];
    data[offset + 1] = tone[1];
    data[offset + 2] = tone[2];
  }
};

const modes = ["Bayer", "Atkinson", "Floyd–Steinberg", "阈值"];

function DitherImage({ src, alt, mode }) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const reduce = useReducedMotion();
  const [resolved, setResolved] = useState(false);
  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    const context = canvas.getContext("2d");
    const grid = document.createElement("canvas");
    const gridContext = grid.getContext("2d", { willReadFrequently: true });
    if (reduce || !context || !gridContext) {
      setResolved(true);
      return;
    }
    let cancelled = false,
      timer;
    const levels = 3;
    const ramp = buildRamp(
      [
        [18, 15, 45],
        [180, 101, 144],
        [255, 232, 194],
      ],
      levels,
    );
    const steps = [14, 10, 7, 5, 3, 2, 1];
    function render(index) {
      if (cancelled) return;
      const width = canvas.clientWidth,
        height = canvas.clientHeight;
      const gridWidth = (grid.width = Math.max(1, Math.round(width / steps[index])));
      const gridHeight = (grid.height = Math.max(1, Math.round(height / steps[index])));
      // Match the crop of the full-resolution image underneath.
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const sw = width / scale,
        sh = height / scale;
      gridContext.drawImage(
        image,
        (image.naturalWidth - sw) / 2,
        (image.naturalHeight - sh) / 2,
        sw,
        sh,
        0,
        0,
        gridWidth,
        gridHeight,
      );
      const frame = gridContext.getImageData(0, 0, gridWidth, gridHeight);
      const values = readLuminance(frame.data);
      const kernel = mode === 1 ? ATKINSON_KERNEL : mode === 2 ? FLOYD_STEINBERG_KERNEL : null;
      const quantised = kernel
        ? diffuse(values, gridWidth, gridHeight, levels, kernel)
        : quantiseOrdered(values, gridWidth, levels, mode === 0);
      applyRamp(frame.data, quantised, ramp);
      gridContext.putImageData(frame, 0, 0);
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.imageSmoothingEnabled = false;
      context.drawImage(grid, 0, 0, canvas.width, canvas.height);
      timer = setTimeout(() => {
        if (index + 1 < steps.length) render(index + 1);
        else setResolved(true);
      }, 180);
    }
    image
      .decode()
      .then(() => render(0))
      .catch(() => {
        if (!cancelled) setResolved(true);
      });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mode, src, reduce]);
  return (
    <>
      <img ref={imageRef} src={src} alt={alt} />
      <motion.canvas
        aria-hidden="true"
        ref={canvasRef}
        style={{ imageRendering: "pixelated", background: "#120f2d" }}
        initial={false}
        animate={{ opacity: resolved ? 0 : 1, clipPath: resolved ? HIDDEN_CLIP : VISIBLE_CLIP }}
        transition={{ duration: reduce ? 0 : REVEAL_DURATION_S, ease: REVEAL_EASE }}
      />
    </>
  );
}

// Local artwork. Seeded grain keeps the same landscape across replays.
function landscape({ id, sunX, sunY, radius, colors }) {
  const [sky, haze, light, ridge, shade, ink] = colors;
  const canvas = document.createElement("canvas");
  const w = (canvas.width = 1200),
    h = (canvas.height = 640);
  const ctx = canvas.getContext("2d");
  let seed = 109 + id * 57;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function gradient(y1, y2, ...colors) {
    const paint = ctx.createLinearGradient(0, y1, 0, y2);
    colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
    return paint;
  }
  function disc(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function polygon(color, ...points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = gradient(0, 380, sky, haze, light);
  ctx.fillRect(0, 0, w, h);
  const night = [3, 5, 6].includes(id);
  if (night) {
    for (let i = 0; i < 1450; i++) {
      const x = random() * w,
        y = random() * 300;
      ctx.globalAlpha = random() * (1 - y / 310);
      disc(x, y, random() ** 4 * 1.8 + 0.3, "#fffdff");
    }
    ctx.globalAlpha = 1;
  } else {
    for (let i = 0; i < 42; i++) {
      const x = random() * w,
        y = random() * 200 + 80;
      const dx = random() * 200 + 100;
      polygon("#fff7df21", [x - dx, y], [x, y - 1 - random() * 6], [x + dx, y + 1]);
    }
  }
  const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 330);
  glow.addColorStop(0, night ? "#ffb5ee99" : "#ffdc8fdd");
  glow.addColorStop(1, "#ffcc9900");
  disc(sunX, sunY, 330, glow);
  disc(
    sunX,
    sunY,
    radius,
    night ? gradient(sunY - radius, sunY + radius, "#fff0d4", "#ff99aa", haze) : "#fff7d9",
  );

  // Midpoint displacement gives a separate ridgeline to every depth plane.
  const horizon = 422;
  function crags(x, y, end, height, roughness) {
    if (end - x < 2) {
      ctx.lineTo(end, height);
      return;
    }
    const mid = (x + end) / 2;
    const elevation = (y + height) / 2 + (random() - 0.5) * roughness;
    crags(x, y, mid, elevation, roughness * 0.59);
    crags(mid, elevation, end, height, roughness * 0.59);
  }
  function pine(x, y, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - height * 0.014, y - height, height * 0.028, height);
    for (let i = 1; i <= 12; i++) {
      const t = i / 12,
        top = y - height + height * t * 0.79;
      for (const side of [-1, 1]) {
        const edge = x + side * (0.035 + t * 0.18) * height * (0.58 + random() * 0.42);
        polygon(
          color,
          [x, top - height * 0.13],
          [edge, top + height * 0.07],
          [x, top + height * 0.05],
        );
      }
    }
  }
  for (let layer = 0; layer < 5; layer++) {
    const base = 240 + layer * 40;
    const color = [ridge, ridge, shade, shade, ink][layer];
    ctx.fillStyle = gradient(base - 90, horizon, color, layer < 3 ? light : shade);
    ctx.globalAlpha = [0.47, 0.7, 0.69, 0.92, 1][layer];
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    let previous = base - 100;
    ctx.lineTo(0, previous);
    for (let x = 150; x <= w; x += 150) {
      const y = base + Math.cos((x - sunX) / 242) * 46 - random() * 45;
      crags(x - 150, previous, x, y, layer === 4 ? 24 : 69);
      previous = y;
    }
    ctx.lineTo(w, horizon);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (let x = 0; x < w; x += 4) {
    const d = Math.abs(x - sunX) / 660;
    pine(x, horizon, 4 + d * d * (50 + random() * 66), ink);
  }
  // Reflect scanlines with a widening ripple toward the viewer.
  for (let y = horizon; y < h; y++) {
    const dy = y - horizon;
    const offset = (random() - 0.5) * (4 + dy * 0.35);
    ctx.drawImage(canvas, 0, horizon - 1 - Math.round(dy * 0.98), w, 1, offset - 25, y, w + 50, 1);
  }
  ctx.fillStyle = gradient(horizon, h, sky + "22", ink + "b0");
  ctx.fillRect(0, horizon, w, h - horizon);
  for (let i = 0; i < 1800; i++) {
    const y = random() * (h - horizon);
    const x = i < 420 ? sunX + (random() - 0.5) * (radius * 2 + y * 0.55) : random() * w;
    ctx.fillStyle = i < 420 ? "#ffe4be61" : "#ffffff20";
    ctx.fillRect(x, horizon + y, 1 + random() * (6 + y * 0.12), 1 + random());
  }
  if (id !== 2 && id !== 6) {
    const x = sunX > 600 ? sunX - 91 : sunX + 110;
    const y = 488;
    polygon(ink, [x - 37, y], [x + 36, y], [x + 24, y + 9], [x - 27, y + 9]);
    polygon("#fff8e8", [x - 1, y - 94], [x - 35, y - 5], [x - 1, y - 6]);
    polygon("#ffc594", [x + 2, y - 72], [x + 30, y - 5], [x + 2, y - 5]);
    polygon("#ffd1aa47", [x, y + 80], [x - 27, y + 12], [x + 19, y + 12]);
  }
  for (const edge of [0, w]) {
    const sign = edge === 0 ? 1 : -1;
    const size = edge === 0 ? (sunX > 600 ? 440 : 280) : sunX > 600 ? 270 : 434;
    polygon(ink, [edge, 455], [edge + sign * size, h], [edge, h]);
    for (let i = 0; i < 95; i++) {
      const t = random();
      pine(edge + size * t * sign, 459 + t * 181, (1 - t) ** 2 * (40 + random() * 230) + 12, ink);
    }
  }
  if (!night) {
    for (let i = 0; i < 7; i++) {
      const x = (sunX > 600 ? 390 : 760) + random() * 150,
        y = 117 + random() * 62;
      polygon(
        ink,
        [x - 13, y - 4],
        [x - 6, y - 4],
        [x, y],
        [x + 6, y - 7],
        [x + 14, y - 9],
        [x + 6, y - 4],
        [x, y + 4],
      );
    }
  }

  const frame = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < frame.data.length; i += 4) {
    const grain = (random() - 0.5) * 14;
    for (let channel = 0; channel < 3; channel++) frame.data[i + channel] += grain;
  }
  ctx.putImageData(frame, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.94);
}

const scenes = [
  {
    id: 3,
    title: "月下远航",
    alt: "巨大行星与星空下的帆船",
    sunX: 558,
    sunY: 209,
    radius: 110,
    colors: ["#1b113a", "#865bbc", "#ffa175", "#98537c", "#332464", "#100d2b"],
  },
];

export default function Index() {
  const [run, replay] = useState(0);
  const index = 0;
  const [mode, setMode] = useState(0);
  const scene = useMemo(() => ({ ...scenes[index], src: landscape(scenes[index]) }), [index]);
  return (
    <section className="su-dither-image-reveal" aria-label="点阵逐级显影">
      <style>{styles}</style>
      <div className="reveal-window">
        <DitherImage key={run} src={scene.src} alt={scene.alt} mode={mode} />
      </div>
      <div className="reveal-controls">
        <label>
          量化模式
          <select
            aria-label="量化模式"
            value={mode}
            onChange={(event) => {
              setMode(Number(event.target.value));
              replay((n) => n + 1);
            }}
          >
            {modes.map((name, i) => (
              <option value={i} key={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <div>
          <button type="button" className="replay" onClick={() => replay((n) => n + 1)}>
            <RotateCcw size={15} aria-hidden="true" />
            重播解析
          </button>
        </div>
      </div>
    </section>
  );
}
const styles = `
.su-dither-image-reveal {
 width:min(100%,740px,calc((100dvh - 88px) * 2.45));
 color:#202124;
 font: 500 14px/1.3 system-ui,sans-serif;
}
.su-dither-image-reveal .reveal-window {
 position:relative;
 isolation:isolate;
 width:100%;
 height:min(calc(100dvh - 88px),390px,50vw);
 border-radius:16px;
 overflow:hidden;
 background:#ffffff;
}
.su-dither-image-reveal :is(img,canvas){ position:absolute;inset:0;width:100%;height:100%;object-fit:cover; }
.su-dither-image-reveal .reveal-controls,.su-dither-image-reveal .reveal-controls :is(div,label,button,strong) {
 display:flex;align-items:center;gap:8px;
}
.su-dither-image-reveal .reveal-controls {margin-top:14px;justify-content:space-between;}
.su-dither-image-reveal strong {font-size:15px;letter-spacing:.06em;}
.su-dither-image-reveal small {opacity:.7;font:12px ui-monospace,monospace;letter-spacing:0;}
.su-dither-image-reveal :is(button,select) { cursor:pointer; border:1px solid #dadce0;background:#fff;color:inherit;height:38px;padding:0 14px;border-radius:22px;}
.su-dither-image-reveal :is(button,select):hover {background:#e9eef6;}
.su-dither-image-reveal :is(.replay,[aria-pressed=true]) {background:#1a73e8;color:#fff;border-color:transparent;}
.su-dither-image-reveal :is(.replay,[aria-pressed=true]):hover{background:#1765cc;}
.su-dither-image-reveal :focus-visible {outline:2px solid #669df6;outline-offset:2px;}
@media (max-width:560px),(max-height:330px){
 .su-dither-image-reveal{width:min(100%,calc((100dvh - 76px) * 2.5));font-size:13px;}
 .su-dither-image-reveal .reveal-window {height:min(calc(100dvh - 76px),50vw);border-radius:12px;}
 .su-dither-image-reveal .reveal-controls {margin-top:10px;}
 .su-dither-image-reveal :is(button,select){height:34px;padding:0 10px;}
}
@media(max-width:390px){
 .su-dither-image-reveal small {display:none;}
 .su-dither-image-reveal .reveal-controls {flex-wrap:wrap;}
 .su-dither-image-reveal .reveal-window {height:min(calc(100dvh - 120px),50vw);}
}

`;
