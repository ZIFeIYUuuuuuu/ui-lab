/*
MIT License

Copyright (c) Animata

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import React, { useEffect, useState, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { RotateCcw, Aperture } from "lucide-react";

function SplitReveal({ src, alt }) {
  const image = useRef(null);
  const [phase, setPhase] = useState("loading");
  const reduce = useReducedMotion();
  useEffect(() => {
    let stopped = false,
      timer;
    async function load() {
      try {
        await image.current.decode();
      } catch {
        if (!stopped) setPhase("done");
        return;
      }
      if (stopped) return;
      if (reduce) {
        setPhase("done");
        return;
      }
      timer = setTimeout(() => {
        setPhase("fade-ui");
        timer = setTimeout(() => setPhase("reveal"), 280);
      }, 240);
    }
    load();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [reduce]);
  return (
    <>
      <img ref={image} src={src} alt={alt} />
      {phase !== "done" && (
        <div
          data-split-reveal-overlay=""
          data-phase={phase}
          aria-busy={phase === "loading"}
          style={{
            position: "absolute",
            inset: 0,
            "--split-reveal-duration": ".85s",
            "--split-reveal-progress-fade": "280ms",
          }}
        >
          {["top", "bottom"].map((side) => (
            <div
              key={side}
              data-split-reveal-shutter={side}
              onAnimationEnd={() => setPhase("done")}
              style={{
                position: "absolute",
                width: "100%",
                height: "50%",
                [side]: 0,
                background: "#151e31",
              }}
            />
          ))}
          <div
            data-split-reveal-progress=""
            style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}
          >
            <Aperture size={38} strokeWidth={1.2} aria-hidden="true" />
          </div>
        </div>
      )}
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
    id: 0,
    title: "松间落日",
    alt: "落日与松林倒映在山湖中，白帆驶过光带",
    sunX: 711,
    sunY: 204,
    radius: 78,
    colors: ["#33335c", "#fb8072", "#ffdba2", "#aa5772", "#382a52", "#120f29"],
  },
];

export default function Index() {
  const [run, replay] = useState(0);
  const index = 0;

  const scene = useMemo(() => ({ ...scenes[index], src: landscape(scenes[index]) }), [index]);
  return (
    <section className="an-split-shutter-reveal" aria-label="上下快门揭幕">
      <style>{styles}</style>
      <div className="reveal-window">
        <SplitReveal key={run} src={scene.src} alt={scene.alt} />
      </div>
      <div className="reveal-controls">
        <strong aria-live="polite">{scene.title}</strong>
        <div>
          <button type="button" className="replay" onClick={() => replay((n) => n + 1)}>
            <RotateCcw size={15} aria-hidden="true" />
            重播快门
          </button>
        </div>
      </div>
    </section>
  );
}
const styles = `
.an-split-shutter-reveal {
 width:min(100%,740px,calc((100dvh - 88px) * 2.45));
 color:#edf2ff;
 font: 500 14px/1.3 system-ui,sans-serif;
}
.an-split-shutter-reveal .reveal-window {
 position:relative;
 isolation:isolate;
 width:100%;
 height:min(calc(100dvh - 88px),390px,50vw);
 border-radius:16px;
 overflow:hidden;
 background:#151e31;
}
.an-split-shutter-reveal :is(img,canvas){ position:absolute;inset:0;width:100%;height:100%;object-fit:cover; }
.an-split-shutter-reveal .reveal-controls,.an-split-shutter-reveal .reveal-controls :is(div,label,button,strong) {
 display:flex;align-items:center;gap:8px;
}
.an-split-shutter-reveal .reveal-controls {margin-top:14px;justify-content:space-between;}
.an-split-shutter-reveal strong {font-size:15px;letter-spacing:.06em;}
.an-split-shutter-reveal small {opacity:.7;font:12px ui-monospace,monospace;letter-spacing:0;}
.an-split-shutter-reveal :is(button,select) { cursor:pointer; border:1px solid #46536a;background:#202b40;color:inherit;height:38px;padding:0 14px;border-radius:22px;}
.an-split-shutter-reveal :is(button,select):hover {background:#31405c;}
.an-split-shutter-reveal :is(.replay,[aria-pressed=true]) {background:#1a73e8;color:#fff;border-color:transparent;}
.an-split-shutter-reveal :is(.replay,[aria-pressed=true]):hover{background:#1765cc;}
.an-split-shutter-reveal :focus-visible {outline:2px solid #669df6;outline-offset:2px;}
@media (max-width:560px),(max-height:330px){
 .an-split-shutter-reveal{width:min(100%,calc((100dvh - 76px) * 2.5));font-size:13px;}
 .an-split-shutter-reveal .reveal-window {height:min(calc(100dvh - 76px),50vw);border-radius:12px;}
 .an-split-shutter-reveal .reveal-controls {margin-top:10px;}
 .an-split-shutter-reveal :is(button,select){height:34px;padding:0 10px;}
}
@media(max-width:390px){
 .an-split-shutter-reveal small {display:none;}
 .an-split-shutter-reveal .reveal-controls {flex-wrap:wrap;}
 .an-split-shutter-reveal .reveal-window {height:min(calc(100dvh - 120px),50vw);}
}

@layer components {
  @keyframes split-reveal-shutter-top {
    from {
      transform: translate3d(0, 0, 0);
    }

    to {
      transform: translate3d(0, -100%, 0);
    }
  }

  @keyframes split-reveal-shutter-bottom {
    from {
      transform: translate3d(0, 0, 0);
    }

    to {
      transform: translate3d(0, 100%, 0);
    }
  }

  [data-split-reveal-overlay] [data-split-reveal-progress] {
    opacity: 1;
    transition: opacity var(--split-reveal-progress-fade) ease-out;
  }

  [data-split-reveal-overlay][data-phase="fade-ui"] [data-split-reveal-progress],
  [data-split-reveal-overlay][data-phase="reveal"] [data-split-reveal-progress] {
    opacity: 0;
  }

  [data-split-reveal-overlay][data-phase="reveal"] [data-split-reveal-shutter="top"] {
    animation: split-reveal-shutter-top var(--split-reveal-duration) cubic-bezier(0.76, 0, 0.24, 1)
      forwards;
  }

  [data-split-reveal-overlay][data-phase="reveal"] [data-split-reveal-shutter="bottom"] {
    animation: split-reveal-shutter-bottom var(--split-reveal-duration)
      cubic-bezier(0.76, 0, 0.24, 1) forwards;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-split-reveal-overlay][data-phase="reveal"] [data-split-reveal-shutter] {
      animation: none;
      opacity: 0;
    }

    [data-split-reveal-overlay] [data-split-reveal-progress] {
      transition: none;
    }
  }
}
`;
