/*
MIT License

Copyright (c) Magic UI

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
import React, { useState, useRef, useEffect } from "react";
import { Play, Pause } from "lucide-react";
import { useReducedMotion } from "motion/react";

const themes = {
  极光: ["#2548e5", "#6a32fa", "#89baff", "#36f3fa", "#abffe8"],
  霞光: ["#a4184e", "#fa4f7c", "#ff9e47", "#ffdf91", "#fff5cb"],
};

function paint(ctx, t, colors) {
  const { width: w, height: h } = ctx.canvas;
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) {
    const x = w * (i / 5 + Math.sin(i + t * 0.6) * 0.13);
    const y = h * (0.5 + 0.42 * Math.cos(i * 1.4 + t));
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, w * 0.31);
    gradient.addColorStop(0, colors[(i % 4) + 1]);
    gradient.addColorStop(1, colors[(i % 4) + 1] + "00");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 72; i++) {
    const f = i / 72;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const u = x / w;
      const y =
        h *
        (f * 0.88 + 0.14 + 0.33 * Math.sin(u * 14 + t + f * 3.8) + 0.12 * Math.cos(u * 24 - t));
      ctx.lineTo(x, y);
    }
    ctx.lineWidth = i % 12 === 0 ? 3 : 1;
    ctx.strokeStyle = colors[4] + (i % 12 === 0 ? "90" : "47");
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
}

// The SVG scales with its viewBox, so the mask tracks its container without a resize listener.
export function VideoText({
  children,
  playing,
  theme,
  fontWeight = 900,
  fontFamily = "Arial Black, Arial, sans-serif",
}) {
  const canvas = useRef(null);
  const time = useRef(0);
  const content = React.Children.toArray(children).join("");
  const escape = (s) =>
    String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll("'", "&apos;");
  const svgMask = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 900 220'><text x='50%' y='53%' font-size='204' font-weight='${escape(fontWeight)}' text-anchor='middle' dominant-baseline='middle' letter-spacing='-9' font-family='${escape(fontFamily)}' textLength='862' lengthAdjust='spacingAndGlyphs'>${escape(content)}</text></svg>`;
  const dataUrlMask = `url("data:image/svg+xml,${encodeURIComponent(svgMask)}")`;
  useEffect(() => {
    const ctx = canvas.current.getContext("2d");
    let frame, prev;
    function draw(now) {
      if (prev !== undefined) time.current += Math.min(64, now - prev) / 1000;
      prev = now;
      paint(ctx, time.current, themes[theme]);
      if (playing) frame = requestAnimationFrame(draw);
    }
    draw(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [playing, theme]);
  return (
    <div className="relative w-full" style={{ aspectRatio: "900/220" }}>
      <div
        className="absolute inset-0"
        style={{
          maskImage: dataUrlMask,
          WebkitMaskImage: dataUrlMask,
          maskSize: "contain",
          WebkitMaskSize: "contain",
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskPosition: "center",
          WebkitMaskPosition: "center",
        }}
      >
        <canvas ref={canvas} width="1440" height="352" className="size-full" aria-hidden="true" />
      </div>
      <span className="sr-only">{content}</span>
    </div>
  );
}
export default function Index() {
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(!reduce);
  const [theme, setTheme] = useState("极光");
  return (
    <section className="grid w-full gap-6" style={{ maxWidth: "min(670px,223vh)" }}>
      <VideoText playing={playing} theme={theme}>
        FLOW
      </VideoText>
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          className="grid size-10 cursor-pointer place-items-center rounded-full bg-[#1a73e8] text-white hover:bg-[#1765cc]"
          aria-label={playing ? "暂停" : "继续"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
        <div className="flex gap-1 rounded-full border border-white/50 p-1">
          {Object.entries(themes).map(([label, colors]) => (
            <button
              key={label}
              type="button"
              className="flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-sm"
              style={{ background: theme === label ? "#ffffff25" : "transparent" }}
              aria-pressed={theme === label}
              onClick={() => setTheme(label)}
            >
              <span
                className="size-3 rounded-full"
                style={{ background: "linear-gradient(140deg," + colors.join(",") + ")" }}
              />
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
