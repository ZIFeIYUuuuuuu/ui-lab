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
import React, { useState, useMemo } from "react";
import { useReducedMotion } from "motion/react";
import { RotateCcw } from "lucide-react";

function DiscloseImage({ src, alt, vertical }) {
  const [loaded, setLoaded] = useState(false);
  const reduce = useReducedMotion();
  return (
    <>
      <img src={src} alt={alt} onLoad={() => setLoaded(true)} />
      {!reduce &&
        [-1, 1].map((sign) => {
          const side = vertical ? (sign < 0 ? "top" : "bottom") : sign < 0 ? "left" : "right";
          const offset = sign * 100 + "%";
          return (
            <div
              key={side}
              aria-hidden="true"
              style={{
                position: "absolute",
                [side]: 0,
                [vertical ? "left" : "top"]: 0,
                width: vertical ? "100%" : "50%",
                height: vertical ? "50%" : "100%",
                background: sign < 0 ? "#0ea5e9" : "#099ee2",
                transform: loaded
                  ? vertical
                    ? "translateY(" + offset + ")"
                    : "translateX(" + offset + ")"
                  : "none",
                animation: loaded ? "disclose-slide 3s cubic-bezier(.405,0,.025,1) both" : "none",
              }}
            />
          );
        })}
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
    if (layer === 0 && id === 2) {
      polygon(shade, [305, 370], [744, 106], [1150, 370]);
      polygon(ridge, [305, 370], [744, 106], [661, 231], [704, 228], [552, 370]);
      polygon(
        "#fff2dc",
        [542, 228],
        [744, 106],
        [826, 160],
        [802, 157],
        [863, 212],
        [731, 143],
        [681, 203],
        [693, 165],
        [611, 237],
        [642, 192],
      );
      polygon("#afc5da", [744, 106], [935, 230], [879, 211], [928, 254], [772, 153], [801, 190]);
    }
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
    id: 2,
    title: "雪峰初晓",
    alt: "雪峰与松林间的晨光和飞鸟",
    sunX: 368,
    sunY: 175,
    radius: 64,
    colors: ["#3676b6", "#ffc5af", "#fff2d6", "#c08489", "#334d74", "#081d39"],
  },
];

export default function Index() {
  const [run, replay] = useState(0);
  const index = 0;
  const [mode, setMode] = useState(0);
  const scene = useMemo(() => ({ ...scenes[index], src: landscape(scenes[index]) }), [index]);
  return (
    <section className="an-disclose-image-reveal" aria-label="双向对开帘幕">
      <style>{styles}</style>
      <div className="reveal-window">
        <DiscloseImage key={run} src={scene.src} alt={scene.alt} vertical={mode === 1} />
      </div>
      <div className="reveal-controls">
        <div role="group" aria-label="帘幕方向">
          {["左右对开", "上下对开"].map((label, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={mode === i}
              onClick={() => {
                setMode(i);
                replay((n) => n + 1);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div>
          <button type="button" className="replay" onClick={() => replay((n) => n + 1)}>
            <RotateCcw size={15} aria-hidden="true" />
            重播帘幕
          </button>
        </div>
      </div>
    </section>
  );
}
const styles = `
.an-disclose-image-reveal {
 width:min(100%,740px,calc((100dvh - 88px) * 2.45));
 color:#202124;
 font: 500 14px/1.3 system-ui,sans-serif;
}
.an-disclose-image-reveal .reveal-window {
 position:relative;
 isolation:isolate;
 width:100%;
 height:min(calc(100dvh - 88px),390px,50vw);
 border-radius:16px;
 overflow:hidden;
 background:#ffffff;
}
.an-disclose-image-reveal :is(img,canvas){ position:absolute;inset:0;width:100%;height:100%;object-fit:cover; }
.an-disclose-image-reveal .reveal-controls,.an-disclose-image-reveal .reveal-controls :is(div,label,button,strong) {
 display:flex;align-items:center;gap:8px;
}
.an-disclose-image-reveal .reveal-controls {margin-top:14px;justify-content:space-between;}
.an-disclose-image-reveal strong {font-size:15px;letter-spacing:.06em;}
.an-disclose-image-reveal small {opacity:.7;font:12px ui-monospace,monospace;letter-spacing:0;}
.an-disclose-image-reveal :is(button,select) { cursor:pointer; border:1px solid #dadce0;background:#fff;color:inherit;height:38px;padding:0 14px;border-radius:22px;}
.an-disclose-image-reveal :is(button,select):hover {background:#e9eef6;}
.an-disclose-image-reveal :is(.replay,[aria-pressed=true]) {background:#1a73e8;color:#fff;border-color:transparent;}
.an-disclose-image-reveal :is(.replay,[aria-pressed=true]):hover{background:#1765cc;}
.an-disclose-image-reveal :focus-visible {outline:2px solid #669df6;outline-offset:2px;}
@media (max-width:560px),(max-height:330px){
 .an-disclose-image-reveal{width:min(100%,calc((100dvh - 76px) * 2.5));font-size:13px;}
 .an-disclose-image-reveal .reveal-window {height:min(calc(100dvh - 76px),50vw);border-radius:12px;}
 .an-disclose-image-reveal .reveal-controls {margin-top:10px;}
 .an-disclose-image-reveal :is(button,select){height:34px;padding:0 10px;}
}
@media(max-width:390px){
 .an-disclose-image-reveal small {display:none;}
 .an-disclose-image-reveal .reveal-controls {flex-wrap:wrap;}
 .an-disclose-image-reveal .reveal-window {height:min(calc(100dvh - 120px),50vw);}
}
@keyframes disclose-slide {from{transform:translate(0,0)}}
`;
