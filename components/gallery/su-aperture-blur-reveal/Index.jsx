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
import { useReducedMotion } from "motion/react";
import { RotateCcw, ArrowRight } from "lucide-react";
const DEFAULT_DURATION_MS = 760;
const MIDPOINT = 0.48;
const MAX_DPR = 2;
const VERTEX_SHADER = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
const FRAGMENT_SHADER = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uProgress;
uniform float uAlpha;
#define PI 3.14159265359

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec2 p = (uv - 0.5) * aspect;
  float r = length(p);
  float a = atan(p.y, p.x);

  float progress = smoothstep(0.0, 1.0, uProgress);
  float radius = mix(0.05, 0.82, progress);
  float apertureNoise = sin(a * 8.0 + uTime * 0.9) * 0.018 + sin(a * 17.0 - uTime * 0.6) * 0.006;
  float d = r - radius - apertureNoise;

  float exitFade = smoothstep(0.94, 0.58, progress);
  float ring = exp(-d * d * 210.0) * exitFade;
  float innerGlow = smoothstep(radius + 0.18, radius - 0.02, r) * smoothstep(0.0, 0.34, progress) * exitFade;
  float outerFeather = smoothstep(radius + 0.22, radius - 0.04, r) * exitFade * 0.55;
  float grain = hash(floor(uv * uRes / 3.0) + floor(uTime * 18.0)) * 0.045;

  vec3 champagne = vec3(1.0, 0.82, 0.56);
  vec3 rose = vec3(1.0, 0.34, 0.62);
  vec3 cyan = vec3(0.62, 0.92, 1.0);
  vec3 color = mix(champagne, rose, smoothstep(-0.4, 0.4, sin(a * 2.0 + uTime * 0.7)));
  color = mix(color, cyan, ring * 0.38 + smoothstep(0.74, 1.0, progress) * 0.18);

  float highlight = ring * (0.82 + grain) + innerGlow * 0.18 + outerFeather * 0.08;
  float alpha = clamp(highlight * uAlpha, 0.0, 0.88);
  gl_FragColor = vec4(color * alpha + vec3(1.0) * ring * 0.22 * uAlpha, alpha);
}
`;
const STRIP = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const easeOutCubic = (value) => 1 - (1 - value) ** 3;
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
    getProgress: () => progress,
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
    const progress = easeOutCubic(raw);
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
      const fadeRaw = clamp01((performance.now() - fadeStartedAt) / 70);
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

function ApertureBlurTransition({ scene, transitionKey }) {
  const canvasRef = useRef(null);
  const container = useRef(null);
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(scene);
  const [active, setActive] = useState(false);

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
      <img
        alt={current.alt}
        src={current.src}
        style={{
          filter: "blur(calc(var(--spread,0) * 14px))",
          transform: "scale(calc(1 + var(--spread,0) * .14))",
        }}
      />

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
  } else if (id !== 2 && id !== 6) {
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
    id: 4,
    title: "雾色鸟居",
    alt: "晨雾中的水上鸟居与远山",
    sunX: 470,
    sunY: 203,
    radius: 50,
    colors: ["#074559", "#65c9c9", "#ffda99", "#55a4ac", "#135268", "#041e30"],
  },
  {
    id: 2,
    title: "雪峰初晓",
    alt: "雪峰与松林间的晨光和飞鸟",
    sunX: 368,
    sunY: 175,
    radius: 64,
    colors: ["#3676b6", "#ffc5af", "#fff2d6", "#c08489", "#334d74", "#081d39"],
  },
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
  const [index, setIndex] = useState(0);

  const scene = useMemo(() => ({ ...scenes[index], src: landscape(scenes[index]) }), [index]);
  return (
    <section className="su-aperture-blur-reveal" aria-label="光圈扩散对焦">
      <style>{styles}</style>
      <div className="reveal-window">
        <ApertureBlurTransition scene={scene} transitionKey={run} />
      </div>
      <div className="reveal-controls">
        <strong aria-live="polite">
          {scene.title}
          <small>{String(index + 1).padStart(2, "0")} / 03</small>
        </strong>
        <div>
          <button type="button" className="replay" onClick={() => replay((n) => n + 1)}>
            <RotateCcw size={15} aria-hidden="true" />
            重播对焦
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
.su-aperture-blur-reveal {
 width:min(100%,740px,calc((100dvh - 88px) * 2.45));
 color:#edf2ff;
 font: 500 14px/1.3 system-ui,sans-serif;
}
.su-aperture-blur-reveal .reveal-window {
 position:relative;
 isolation:isolate;
 width:100%;
 height:min(calc(100dvh - 88px),390px,50vw);
 border-radius:16px;
 overflow:hidden;
 background:#151e31;
}
.su-aperture-blur-reveal :is(img,canvas){ position:absolute;inset:0;width:100%;height:100%;object-fit:cover; }
.su-aperture-blur-reveal .reveal-controls,.su-aperture-blur-reveal .reveal-controls :is(div,label,button,strong) {
 display:flex;align-items:center;gap:8px;
}
.su-aperture-blur-reveal .reveal-controls {margin-top:14px;justify-content:space-between;}
.su-aperture-blur-reveal strong {font-size:15px;letter-spacing:.06em;}
.su-aperture-blur-reveal small {opacity:.7;font:12px ui-monospace,monospace;letter-spacing:0;}
.su-aperture-blur-reveal :is(button,select) { cursor:pointer; border:1px solid #46536a;background:#202b40;color:inherit;height:38px;padding:0 14px;border-radius:22px;}
.su-aperture-blur-reveal :is(button,select):hover {background:#31405c;}
.su-aperture-blur-reveal :is(.replay,[aria-pressed=true]) {background:#1a73e8;color:#fff;border-color:transparent;}
.su-aperture-blur-reveal :is(.replay,[aria-pressed=true]):hover{background:#1765cc;}
.su-aperture-blur-reveal :focus-visible {outline:2px solid #669df6;outline-offset:2px;}
@media (max-width:560px),(max-height:330px){
 .su-aperture-blur-reveal{width:min(100%,calc((100dvh - 76px) * 2.5));font-size:13px;}
 .su-aperture-blur-reveal .reveal-window {height:min(calc(100dvh - 76px),50vw);border-radius:12px;}
 .su-aperture-blur-reveal .reveal-controls {margin-top:10px;}
 .su-aperture-blur-reveal :is(button,select){height:34px;padding:0 10px;}
}
@media(max-width:390px){
 .su-aperture-blur-reveal small {display:none;}
 .su-aperture-blur-reveal .reveal-controls {flex-wrap:wrap;}
 .su-aperture-blur-reveal .reveal-window {height:min(calc(100dvh - 120px),50vw);}
}

`;
