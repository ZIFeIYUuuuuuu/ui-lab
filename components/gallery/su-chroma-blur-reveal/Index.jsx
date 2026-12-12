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
import React, { useEffect, useState, useMemo, useId, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { RotateCcw, ArrowRight } from "lucide-react";
const DEFAULT_DURATION_MS = 1040;
const MIDPOINT = 0.5;
const MAX_DPR = 2;
const VERTEX_SHADER = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
const FRAGMENT_SHADER = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uProgress;
uniform float uAlpha;
#define PI 3.14159265359

float hash(vec2 p){ return fract(sin(dot(p, vec2(41.0, 289.0))) * 45758.5453); }
float noise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float p = smoothstep(0.0, 1.0, uProgress);
  float field = uv.x * 0.62 + uv.y * 0.38;
  float n = noise(uv * 10.0 + vec2(uTime * 0.28, -uTime * 0.18));
  float wave = sin((uv.y + n * 0.12) * 28.0 + uTime * 2.2) * 0.018;
  float front = p * 1.42 - 0.2;
  float d = field + wave - front;

  float curtain = exp(-d * d * 34.0);
  float softGrain = noise(uv * 34.0 + uTime * 0.18) * 0.055;
  float chroma = exp(-(d + 0.045) * (d + 0.045) * 52.0) + exp(-(d - 0.045) * (d - 0.045) * 52.0);
  float exitFade = smoothstep(1.0, 0.74, p);
  float entryFade = smoothstep(0.0, 0.16, p);

  vec3 brandPink = vec3(1.0, 0.32, 0.64);
  vec3 champagne = vec3(1.0, 0.82, 0.56);
  vec3 seafoam = vec3(0.52, 0.90, 0.78);
  vec3 porcelain = vec3(1.0, 0.97, 0.90);
  vec3 color = mix(brandPink, champagne, smoothstep(-0.18, 0.18, sin((uv.y + n) * PI * 2.0)));
  color = mix(color, seafoam, smoothstep(0.2, 1.0, chroma) * 0.34);
  color = mix(color, porcelain, 0.16);

  float alpha = (curtain * 0.72 + chroma * 0.18 + softGrain * curtain) * entryFade * exitFade * uAlpha;
  gl_FragColor = vec4(color * alpha, clamp(alpha, 0.0, 0.86));
}
`;
const STRIP = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const easeOutQuart = (value) => 1 - (1 - value) ** 4;
const easeInOutCubic = (value) => (value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2);
const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
};
const resize = (canvas, gl) => {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  gl.viewport(0, 0, width, height);
};
const createController = (canvas) => {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  });
  if (!gl) {
    return null;
  }
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!(vertex && fragment && program)) {
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, STRIP, gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uRes = gl.getUniformLocation(program, "uRes");
  const uTime = gl.getUniformLocation(program, "uTime");
  const uProgress = gl.getUniformLocation(program, "uProgress");
  const uAlpha = gl.getUniformLocation(program, "uAlpha");
  const startedAt = performance.now();
  let progress = 0;
  let alpha = 0;

  let destroyed = false;
  const tick = () => {
    if (destroyed) {
      return;
    }
    resize(canvas, gl);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (performance.now() - startedAt) / 1000);
    gl.uniform1f(uProgress, progress);
    gl.uniform1f(uAlpha, alpha);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  return {
    destroy: () => {
      destroyed = true;

      gl.clear(gl.COLOR_BUFFER_BIT);
      if (buffer) {
        gl.deleteBuffer(buffer);
      }
      gl.deleteProgram(program);
    },
    setAlpha: (nextAlpha) => {
      alpha = clamp01(nextAlpha);
      tick();
    },
    setProgress: (nextProgress) => {
      progress = clamp01(nextProgress);
      tick();
    },
  };
};
const play = (controller, duration, onMidpoint, onComplete) => {
  let frame = 0;
  let cancelled = false;
  let didSwap = false;
  const startedAt = performance.now();
  controller.setAlpha(1);
  const advance = () => {
    if (cancelled) {
      return;
    }
    const raw = clamp01((performance.now() - startedAt) / duration);
    const progress = easeOutQuart(raw);
    controller.setProgress(progress);
    if (!(didSwap || progress < MIDPOINT)) {
      didSwap = true;
      onMidpoint();
    }
    if (raw < 1) {
      frame = requestAnimationFrame(advance);
      return;
    }
    if (!didSwap) {
      onMidpoint();
    }
    const fadeStartedAt = performance.now();
    const fade = () => {
      if (cancelled) {
        return;
      }
      const fadeRaw = clamp01((performance.now() - fadeStartedAt) / 90);
      controller.setAlpha(1 - easeInOutCubic(fadeRaw));
      if (fadeRaw < 1) {
        frame = requestAnimationFrame(fade);
        return;
      }
      controller.setAlpha(0);
      controller.setProgress(0);
      onComplete();
    };
    frame = requestAnimationFrame(fade);
  };
  frame = requestAnimationFrame(advance);
  return {
    cancel: () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    },
  };
};

function ChromaBlurTransition({ scene, transitionKey }) {
  const canvasRef = useRef(null);
  const container = useRef(null);
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(scene);
  const [active, setActive] = useState(false);
  const filterId = useId();
  const controllerRef = useRef(null);
  useEffect(() => {
    const controller = createController(canvasRef.current);
    controllerRef.current = controller;
    return () => {
      controller?.destroy();
      controllerRef.current = null;
    };
  }, []);
  useEffect(() => {
    const controller = controllerRef.current;
    if (reduce) {
      setCurrent(scene);
      setActive(false);
      return;
    }
    const surface = container.current;
    setActive(true);
    const swap = () => setCurrent(scene);
    const finish = () => setActive(false);
    if (!controller) {
      // Keep the image transition usable on devices without WebGL.
      const sweep = surface
        .querySelector("[data-fallback]")
        .animate([{ transform: "translateX(-100%)" }, { transform: "translateX(100%)" }], {
          duration: DEFAULT_DURATION_MS,
          easing: "ease-in-out",
        });
      const timer = setTimeout(swap, DEFAULT_DURATION_MS / 2);
      sweep.onfinish = finish;
      return () => {
        clearTimeout(timer);
        sweep.cancel();
      };
    }
    // Drive the image and the original shader from the same eased timeline.
    const playback = play(
      {
        ...controller,
        setProgress(p) {
          surface.style.setProperty("--spread", String(Math.sin(Math.PI * p)));
          controller.setProgress(p);
        },
      },
      DEFAULT_DURATION_MS,
      swap,
      finish,
    );
    return () => {
      playback.cancel();
      controller.setAlpha(0);
    };
  }, [scene, transitionKey, reduce]);
  return (
    <div
      ref={container}
      data-transitioning={active}
      style={{ position: "absolute", inset: 0, isolation: "isolate" }}
    >
      <img alt={current.alt} src={current.src} />
      {active && (
        <>
          <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
            <defs>
              {[0, 1, 2].map((c) => (
                <filter id={filterId + c} key={c} colorInterpolationFilters="sRGB">
                  <feColorMatrix
                    type="matrix"
                    values={[
                      c === 0 ? 1 : 0,
                      0,
                      0,
                      0,
                      0,
                      0,
                      c === 1 ? 1 : 0,
                      0,
                      0,
                      0,
                      0,
                      0,
                      c === 2 ? 1 : 0,
                      0,
                      0,
                      0,
                      0,
                      0,
                      1,
                      0,
                    ].join(" ")}
                  />
                </filter>
              ))}
            </defs>
          </svg>
          <div
            style={{ position: "absolute", inset: 0, background: "black", isolation: "isolate" }}
          >
            {[-1, 0, 1].map((side, c) => (
              <img
                key={side}
                alt=""
                src={current.src}
                style={{
                  mixBlendMode: "screen",
                  filter: "url(#" + filterId + c + ") blur(calc(var(--spread,0) * 3px))",
                  transform:
                    "translateX(calc(var(--spread,0) * " +
                    side * 25 +
                    "px)) scale(calc(1 + var(--spread,0) * .18))",
                }}
              />
            ))}
          </div>
        </>
      )}
      <div
        data-fallback=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          transform: "translateX(-100%)",
          background:
            "linear-gradient(105deg,transparent 24%,#76edff99,#fff7ec,#ff76ad99,transparent 76%)",
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ opacity: active ? 1 : 0, transition: "opacity 75ms" }}
      />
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
    id: 5,
    title: "双月沙丘",
    alt: "粉紫色天空下的双月与沙丘",
    sunX: 780,
    sunY: 207,
    radius: 102,
    colors: ["#14133b", "#dd5e90", "#ffbc81", "#ff8b62", "#9c3065", "#190d32"],
  },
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
  const [index, setIndex] = useState(0);

  const scene = useMemo(() => ({ ...scenes[index], src: landscape(scenes[index]) }), [index]);
  return (
    <section className="su-chroma-blur-reveal" aria-label="RGB 色散汇聚">
      <style>{styles}</style>
      <div className="reveal-window">
        <ChromaBlurTransition scene={scene} transitionKey={run} />
      </div>
      <div className="reveal-controls">
        <strong aria-live="polite">
          {scene.title}
          <small>{String(index + 1).padStart(2, "0")} / 03</small>
        </strong>
        <div>
          <button type="button" className="replay" onClick={() => replay((n) => n + 1)}>
            <RotateCcw size={15} aria-hidden="true" />
            重播色散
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
.su-chroma-blur-reveal {
 width:min(100%,740px,calc((100dvh - 88px) * 2.45));
 color:#edf2ff;
 font: 500 14px/1.3 system-ui,sans-serif;
}
.su-chroma-blur-reveal .reveal-window {
 position:relative;
 isolation:isolate;
 width:100%;
 height:min(calc(100dvh - 88px),390px,50vw);
 border-radius:16px;
 overflow:hidden;
 background:#151e31;
}
.su-chroma-blur-reveal :is(img,canvas){ position:absolute;inset:0;width:100%;height:100%;object-fit:cover; }
.su-chroma-blur-reveal .reveal-controls,.su-chroma-blur-reveal .reveal-controls :is(div,label,button,strong) {
 display:flex;align-items:center;gap:8px;
}
.su-chroma-blur-reveal .reveal-controls {margin-top:14px;justify-content:space-between;}
.su-chroma-blur-reveal strong {font-size:15px;letter-spacing:.06em;}
.su-chroma-blur-reveal small {opacity:.7;font:12px ui-monospace,monospace;letter-spacing:0;}
.su-chroma-blur-reveal :is(button,select) { cursor:pointer; border:1px solid #46536a;background:#202b40;color:inherit;height:38px;padding:0 14px;border-radius:22px;}
.su-chroma-blur-reveal :is(button,select):hover {background:#31405c;}
.su-chroma-blur-reveal :is(.replay,[aria-pressed=true]) {background:#1a73e8;color:#fff;border-color:transparent;}
.su-chroma-blur-reveal :is(.replay,[aria-pressed=true]):hover{background:#1765cc;}
.su-chroma-blur-reveal :focus-visible {outline:2px solid #669df6;outline-offset:2px;}
@media (max-width:560px),(max-height:330px){
 .su-chroma-blur-reveal{width:min(100%,calc((100dvh - 76px) * 2.5));font-size:13px;}
 .su-chroma-blur-reveal .reveal-window {height:min(calc(100dvh - 76px),50vw);border-radius:12px;}
 .su-chroma-blur-reveal .reveal-controls {margin-top:10px;}
 .su-chroma-blur-reveal :is(button,select){height:34px;padding:0 10px;}
}
@media(max-width:390px){
 .su-chroma-blur-reveal small {display:none;}
 .su-chroma-blur-reveal .reveal-controls {flex-wrap:wrap;}
 .su-chroma-blur-reveal .reveal-window {height:min(calc(100dvh - 120px),50vw);}
}

`;
