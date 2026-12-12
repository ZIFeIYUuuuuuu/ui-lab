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
import React, { useEffect, useState, useMemo, useLayoutEffect, useRef } from "react";
import { useReducedMotion, motion, useInView } from "motion/react";
import { RotateCcw, ArrowRight } from "lucide-react";

function VerticalTiles({
  src,
  alt,
  minTileWidth = 32,
  animationDelay = 0.25,
  animationDuration = 0.5,
  stagger = 0.05,
}) {
  const containerRef = useRef(null);
  const [tiles, setTiles] = useState([]);
  const isInView = useInView(containerRef, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();
  useLayoutEffect(() => {
    const container = containerRef.current;
    const calculateTiles = () => {
      const width = container.offsetWidth;
      const count = Math.max(3, Math.floor(width / minTileWidth));
      setTiles(
        Array.from({ length: count }, (_, id) => ({
          id,
          width: width / count + 1,
          order: Math.abs(id - Math.floor((count - 1) / 2)),
        })),
      );
    };
    calculateTiles();
    const observer = new ResizeObserver(calculateTiles);
    observer.observe(container);
    return () => observer.disconnect();
  }, [minTileWidth]);
  return (
    <div ref={containerRef} style={{ position: "absolute", inset: 0 }}>
      <img src={src} alt={alt} />
      {!reduce &&
        tiles.map((tile) => (
          <motion.div
            key={tile.id}
            aria-hidden="true"
            style={{
              position: "absolute",
              width: tile.width,
              left: (tile.id * 100) / tiles.length + "%",
              top: 0,
              height: "100%",
              background: tile.id % 2 ? "#222e43" : "#253247",
            }}
            initial={{ y: 0 }}
            animate={{ y: isInView ? "100%" : 0 }}
            transition={{
              duration: animationDuration,
              delay: animationDelay + tile.order * stagger,
              ease: [0.45, 0, 0.55, 1],
            }}
          />
        ))}
    </div>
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
  if (id === 5) disc(475, 145, 31, "#ffdbd4");
  if (id === 1 || id === 5) {
    for (let layer = 0; layer < 7; layer++) {
      const y = 278 + layer * 53,
        x = 230 + random() * 725;
      const high = y - 40 - random() * 68;
      const shadow = [ridge, ridge, shade, shade, shade, ink, ink][layer];
      const highlight = [light, light, ridge, ridge, ridge, shade, shade][layer];
      ctx.fillStyle = gradient(high, y + 86, highlight, shadow);
      ctx.beginPath();
      ctx.moveTo(0, y + 16);
      ctx.bezierCurveTo(x * 0.49, y + 31, x * 0.69, high + 9, x, high);
      ctx.bezierCurveTo(x + 140, high - 4, 1020, y + 20, w, y - 7);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, high);
      ctx.bezierCurveTo(x + 140, high - 4, 1020, y + 20, w, y - 7);
      ctx.lineTo(w, h);
      ctx.lineTo(x - 110, h);
      ctx.bezierCurveTo(x + 260, y + 65, x - 120, high + 40, x, high);
      ctx.fillStyle = gradient(high, y + 120, shadow, highlight);
      ctx.fill();
    }
    if (id === 1) {
      function balloon(x, y, r) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(r, r);
        for (let i = 0; i < 5; i++) {
          const width = 1 - i * 0.22;
          ctx.beginPath();
          ctx.moveTo(-0.13, 1.45);
          ctx.bezierCurveTo(-0.12, 1.23, -width, 0.77, -width, 0);
          ctx.bezierCurveTo(-width, -1.35, width, -1.35, width, 0);
          ctx.bezierCurveTo(width, 0.77, 0.12, 1.23, 0.13, 1.45);
          ctx.fillStyle = i % 2 ? "#ffdf9c" : "#ae3526";
          ctx.fill();
        }
        ctx.fillStyle = ink;
        ctx.fillRect(-0.115, 1.52, 0.23, 0.18);
        ctx.restore();
      }
      balloon(808, 183, 64);
      balloon(634, 215, 24);
      balloon(944, 134, 15);
    }
  } else {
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
      ctx.drawImage(
        canvas,
        0,
        horizon - 1 - Math.round(dy * 0.98),
        w,
        1,
        offset - 25,
        y,
        w + 50,
        1,
      );
    }
    ctx.fillStyle = gradient(horizon, h, sky + "22", ink + "b0");
    ctx.fillRect(0, horizon, w, h - horizon);
    for (let i = 0; i < 1800; i++) {
      const y = random() * (h - horizon);
      const x = i < 420 ? sunX + (random() - 0.5) * (radius * 2 + y * 0.55) : random() * w;
      ctx.fillStyle = i < 420 ? "#ffe4be61" : "#ffffff20";
      ctx.fillRect(x, horizon + y, 1 + random() * (6 + y * 0.12), 1 + random());
    }
    if (id === 4) {
      const x = 595;
      // Gate pillars and broken reflection.
      for (const side of [-1, 1]) {
        const base = x + side * 64;
        polygon(
          "#8b2821",
          [base - 8, 477],
          [base + 8, 477],
          [base + 8 - side * 9, 322],
          [base - 8 - side * 9, 322],
        );
        ctx.fillStyle = ink;
        ctx.fillRect(base - 9, 451, 18, 26);
        for (let y = 478; y < 600; y += 3) {
          ctx.fillStyle = "#39163477";
          ctx.fillRect(base - 9 + random() * 13, y, 18, 2);
        }
      }
      ctx.fillStyle = "#9c3824";
      ctx.fillRect(x - 86, 357, 172, 10);
      ctx.fillRect(x - 11, 326, 22, 34);
      polygon(
        "#bd3b20",
        [x - 108, 307],
        [x, 320],
        [x + 108, 307],
        [x + 96, 327],
        [x, 333],
        [x - 96, 327],
      );
      polygon(
        ink,
        [x - 118, 299],
        [x, 310],
        [x + 118, 299],
        [x + 110, 311],
        [x, 321],
        [x - 110, 311],
      );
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
    id: 1,
    title: "风过沙海",
    alt: "杏色沙丘上空的热气球",
    sunX: 402,
    sunY: 200,
    radius: 93,
    colors: ["#306f92", "#fdba7e", "#ffdf94", "#ffbc68", "#b94b30", "#571f29"],
  },
  {
    id: 5,
    title: "双月沙丘",
    alt: "粉紫色天空下的双月与沙丘",
    sunX: 780,
    sunY: 207,
    radius: 102,
    colors: ["#14133b", "#dd5e90", "#ffbc81", "#ff8b62", "#9c3065", "#190d32"],
  },
  {
    id: 4,
    title: "雾色鸟居",
    alt: "晨雾中的水上鸟居与远山",
    sunX: 470,
    sunY: 203,
    radius: 50,
    colors: ["#074559", "#65c9c9", "#ffda99", "#55a4ac", "#135268", "#041e30"],
  },
];

export default function Index() {
  const [run, replay] = useState(0);
  const [index, setIndex] = useState(0);

  const scene = useMemo(() => ({ ...scenes[index], src: landscape(scenes[index]) }), [index]);
  return (
    <section className="an-vertical-tiles-reveal" aria-label="竖向百叶揭幕">
      <style>{styles}</style>
      <div className="reveal-window">
        <VerticalTiles key={run} src={scene.src} alt={scene.alt} />
      </div>
      <div className="reveal-controls">
        <strong aria-live="polite">
          {scene.title}
          <small>{String(index + 1).padStart(2, "0")} / 03</small>
        </strong>
        <div>
          <button type="button" className="replay" onClick={() => replay((n) => n + 1)}>
            <RotateCcw size={15} aria-hidden="true" />
            重播揭幕
          </button>
          <button
            type="button"
            onClick={() => {
              setIndex((n) => (n + 1) % scenes.length);
              replay((n) => n + 1);
            }}
          >
            下一幅
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
const styles = `
.an-vertical-tiles-reveal {
 width:min(100%,740px,calc((100dvh - 88px) * 2.45));
 color:#202124;
 font: 500 14px/1.3 system-ui,sans-serif;
}
.an-vertical-tiles-reveal .reveal-window {
 position:relative;
 isolation:isolate;
 width:100%;
 height:min(calc(100dvh - 88px),390px,50vw);
 border-radius:16px;
 overflow:hidden;
 background:#ffffff;
}
.an-vertical-tiles-reveal :is(img,canvas){ position:absolute;inset:0;width:100%;height:100%;object-fit:cover; }
.an-vertical-tiles-reveal .reveal-controls,.an-vertical-tiles-reveal .reveal-controls :is(div,label,button,strong) {
 display:flex;align-items:center;gap:8px;
}
.an-vertical-tiles-reveal .reveal-controls {margin-top:14px;justify-content:space-between;}
.an-vertical-tiles-reveal strong {font-size:15px;letter-spacing:.06em;}
.an-vertical-tiles-reveal small {opacity:.7;font:12px ui-monospace,monospace;letter-spacing:0;}
.an-vertical-tiles-reveal :is(button,select) { cursor:pointer; border:1px solid #dadce0;background:#fff;color:inherit;height:38px;padding:0 14px;border-radius:22px;}
.an-vertical-tiles-reveal :is(button,select):hover {background:#e9eef6;}
.an-vertical-tiles-reveal :is(.replay,[aria-pressed=true]) {background:#1a73e8;color:#fff;border-color:transparent;}
.an-vertical-tiles-reveal :is(.replay,[aria-pressed=true]):hover{background:#1765cc;}
.an-vertical-tiles-reveal :focus-visible {outline:2px solid #669df6;outline-offset:2px;}
@media (max-width:560px),(max-height:330px){
 .an-vertical-tiles-reveal{width:min(100%,calc((100dvh - 76px) * 2.5));font-size:13px;}
 .an-vertical-tiles-reveal .reveal-window {height:min(calc(100dvh - 76px),50vw);border-radius:12px;}
 .an-vertical-tiles-reveal .reveal-controls {margin-top:10px;}
 .an-vertical-tiles-reveal :is(button,select){height:34px;padding:0 10px;}
}
@media(max-width:390px){
 .an-vertical-tiles-reveal small {display:none;}
 .an-vertical-tiles-reveal .reveal-controls {flex-wrap:wrap;}
 .an-vertical-tiles-reveal .reveal-window {height:min(calc(100dvh - 120px),50vw);}
}

`;
