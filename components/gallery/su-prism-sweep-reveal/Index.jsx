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
const DEFAULT_DURATION_MS = 1240;
const OUTRO_MS = 82;
const CONTENT_SWAP_RATIO = 0.52;
const MAX_DEVICE_PIXEL_RATIO = 2;
const MIN_PHASE_MS = 80;
const HIDDEN_OPACITY = 0;
const VISIBLE_OPACITY = 1;
const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;
const FRAGMENT_SHADER = `
precision mediump float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uClock;
uniform float uTravel;
uniform float uOpacity;
uniform float uAxis;
uniform float uForward;
uniform float uSpan;
uniform float uSoftness;
uniform float uBend;
uniform float uFacet;
uniform float uBloom;
uniform vec3 uInk;
uniform vec3 uPearl;
uniform vec3 uWarm;
uniform vec3 uCool;

float saturate(float value) {
  return clamp(value, 0.0, 1.0);
}

float triangleWave(float value) {
  return abs(fract(value) * 2.0 - 1.0);
}

float softRidge(float distance, float width) {
  return exp(-distance * distance / max(width, 0.0001));
}

void main() {
  vec2 uv = vUv;
  vec2 pixel = 1.0 / max(uResolution, vec2(1.0));

  float mainAxis = mix(uv.x, uv.y, uAxis);
  float crossAxis = mix(uv.y, uv.x, uAxis);
  mainAxis = mix(mainAxis, 1.0 - mainAxis, step(0.0, -uForward));

  float time = uClock * 0.42;
  float drift =
      sin(crossAxis * 7.0 + time * 1.8) * 0.024
    + sin(crossAxis * 17.0 - time * 1.1 + 1.6) * 0.010
    + sin((mainAxis + crossAxis) * 11.0 + time * 0.7) * 0.006;
  drift *= uBend;

  float travel = -0.34 + uTravel * 1.68;
  float d = mainAxis - travel - drift;
  float ad = abs(d);

  float field = 1.0 - smoothstep(uSpan, uSpan + uSoftness, ad);
  float inner = 1.0 - smoothstep(uSpan * 0.28, uSpan, ad);
  float frontRidge = softRidge(d - uSpan * 0.34, 0.0017 + pixel.x * 16.0);
  float backRidge = softRidge(d + uSpan * 0.54, 0.0035 + pixel.y * 14.0) * 0.55;

  float facetGrid = triangleWave(crossAxis * uFacet + mainAxis * 2.1 + time * 0.35);
  float facetCuts = smoothstep(0.18, 0.92, facetGrid);
  float diagonal = triangleWave((crossAxis - mainAxis * 0.36) * (uFacet * 0.44) - time * 0.2);
  float caustic = pow(1.0 - diagonal, 4.0) * 0.42 + pow(facetCuts, 2.2) * 0.22;

  float glass = saturate(field * (0.5 + inner * 0.42) + frontRidge * 0.52 + backRidge * 0.2);
  float gateIn = smoothstep(0.02, 0.14, uTravel);
  float gateOut = 1.0 - smoothstep(0.9, 1.0, uTravel);
  float envelope = gateIn * gateOut;

  vec3 base = mix(uCool, uWarm, saturate(crossAxis * 0.82 + drift * 4.5));
  vec3 prism = mix(base, uPearl, inner * 0.36 + frontRidge * 0.5);
  prism = mix(prism, uInk, smoothstep(0.55, 0.0, ad) * 0.1);
  prism += caustic * uBloom * mix(uWarm, uPearl, 0.38);
  prism += frontRidge * uBloom * mix(uWarm, uCool, 0.22) * 0.72;
  prism += backRidge * uBloom * uCool * 0.7;

  float vignette = smoothstep(0.0, 0.025, crossAxis) * smoothstep(1.0, 0.975, crossAxis);
  float alpha = saturate(glass * 0.64 + frontRidge * 0.24 + backRidge * 0.14);
  alpha *= uOpacity * envelope * vignette;

  gl_FragColor = vec4(prism * alpha, alpha);
}
`;
const FULLSCREEN_TRIANGLES = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
const TONE_CONFIGS = {
  aperture: {
    bend: 0.42,
    bloom: 0.86,
    cool: [0.92, 0.78, 0.66],
    facet: 9.5,
    ink: [0.24, 0.16, 0.12],
    pearl: [1, 0.96, 0.88],
    softness: 0.076,
    span: 0.17,
    warm: [1, 0.62, 0.38],
  },
  beam: {
    bend: 0.12,
    bloom: 1.08,
    cool: [0.86, 0.72, 0.5],
    facet: 18,
    ink: [0.2, 0.13, 0.07],
    pearl: [1, 0.9, 0.68],
    softness: 0.038,
    span: 0.092,
    warm: [1, 0.48, 0.18],
  },
  chroma: {
    bend: 0.9,
    bloom: 0.78,
    cool: [0.38, 0.86, 0.84],
    facet: 13.5,
    ink: [0.18, 0.16, 0.3],
    pearl: [0.96, 0.88, 1],
    softness: 0.082,
    span: 0.15,
    warm: [1, 0.34, 0.72],
  },
  prism: {
    bend: 0.76,
    bloom: 0.58,
    cool: [0.28, 0.78, 0.86],
    facet: 12,
    ink: [0.2, 0.16, 0.26],
    pearl: [0.94, 0.82, 0.9],
    softness: 0.07,
    span: 0.14,
    warm: [0.98, 0.28, 0.58],
  },
};
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const directionToShader = (direction) => {
  switch (direction) {
    case "right":
      return {
        axis: 0,
        forward: -1,
      };
    case "up":
      return {
        axis: 1,
        forward: 1,
      };
    case "down":
      return {
        axis: 1,
        forward: -1,
      };
    default:
      return {
        axis: 0,
        forward: 1,
      };
  }
};
const easePrismTravel = (progress) => {
  const clamped = clamp01(progress);
  return 1 - (1 - clamped) ** 3.35;
};
const easeOpacityOut = (progress) => {
  const clamped = clamp01(progress);
  return clamped * clamped * (3 - 2 * clamped);
};
const compileShader = (gl, type, source) => {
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
const createProgram = (gl) => {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!(vertex && fragment)) {
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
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
  return program;
};
const resizeCanvas = (canvas, gl) => {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  gl.viewport(0, 0, width, height);
};
const getUniforms = (gl, program) => ({
  uAxis: gl.getUniformLocation(program, "uAxis"),
  uBend: gl.getUniformLocation(program, "uBend"),
  uBloom: gl.getUniformLocation(program, "uBloom"),
  uClock: gl.getUniformLocation(program, "uClock"),
  uCool: gl.getUniformLocation(program, "uCool"),
  uFacet: gl.getUniformLocation(program, "uFacet"),
  uForward: gl.getUniformLocation(program, "uForward"),
  uInk: gl.getUniformLocation(program, "uInk"),
  uOpacity: gl.getUniformLocation(program, "uOpacity"),
  uPearl: gl.getUniformLocation(program, "uPearl"),
  uResolution: gl.getUniformLocation(program, "uResolution"),
  uSoftness: gl.getUniformLocation(program, "uSoftness"),
  uSpan: gl.getUniformLocation(program, "uSpan"),
  uTravel: gl.getUniformLocation(program, "uTravel"),
  uWarm: gl.getUniformLocation(program, "uWarm"),
});
const setRgbUniform = (gl, location, value) => {
  gl.uniform3f(location, value[0], value[1], value[2]);
};
const drawShader = (canvas, state) => {
  const { gl, uniforms } = state;
  const directionUniforms = directionToShader(state.direction);
  const toneConfig = TONE_CONFIGS[state.tone];
  resizeCanvas(canvas, gl);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
  gl.uniform1f(uniforms.uClock, (performance.now() - state.startedAt) / 1000);
  gl.uniform1f(uniforms.uTravel, state.travel);
  gl.uniform1f(uniforms.uOpacity, state.opacity);
  gl.uniform1f(uniforms.uAxis, directionUniforms.axis);
  gl.uniform1f(uniforms.uForward, directionUniforms.forward);
  gl.uniform1f(uniforms.uSpan, toneConfig.span);
  gl.uniform1f(uniforms.uSoftness, toneConfig.softness);
  gl.uniform1f(uniforms.uBend, toneConfig.bend);
  gl.uniform1f(uniforms.uFacet, toneConfig.facet);
  gl.uniform1f(uniforms.uBloom, toneConfig.bloom);
  setRgbUniform(gl, uniforms.uInk, toneConfig.ink);
  setRgbUniform(gl, uniforms.uPearl, toneConfig.pearl);
  setRgbUniform(gl, uniforms.uWarm, toneConfig.warm);
  setRgbUniform(gl, uniforms.uCool, toneConfig.cool);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
};
const createShaderController = (canvas, direction, tone) => {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    stencil: false,
  });
  if (!gl) {
    return null;
  }
  const program = createProgram(gl);
  if (!program) {
    return null;
  }
  const buffer = gl.createBuffer();
  const position = gl.getAttribLocation(program, "position");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, FULLSCREEN_TRIANGLES, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const state = {
    buffer,
    direction,
    gl,
    opacity: HIDDEN_OPACITY,
    program,
    startedAt: performance.now(),
    tone,
    travel: 0,
    uniforms: getUniforms(gl, program),
  };
  let destroyed = false;
  const tick = () => {
    if (destroyed) {
      return;
    }
    drawShader(canvas, state);
  };

  return {
    destroy: () => {
      destroyed = true;

      state.gl.clear(state.gl.COLOR_BUFFER_BIT);
      if (state.buffer) {
        state.gl.deleteBuffer(state.buffer);
      }
      state.gl.deleteProgram(state.program);
    },
    getTravel: () => state.travel,
    setDirection: (nextDirection) => {
      state.direction = nextDirection;
    },
    setOpacity: (opacity) => {
      state.opacity = clamp01(opacity);
      tick();
    },
    setTone: (nextTone) => {
      state.tone = nextTone;
    },
    setTravel: (travel) => {
      state.travel = clamp01(travel);
      tick();
    },
  };
};
const useShaderController = ({ canvasRef, direction, tone }) => {
  const controllerRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const controller = createShaderController(canvas, direction, tone);
    controllerRef.current = controller;
    return () => {
      controller?.destroy();
      controllerRef.current = null;
    };
  }, [canvasRef, direction, tone]);
  useEffect(() => {
    controllerRef.current?.setDirection(direction);
    controllerRef.current?.setTone(tone);
  }, [direction, tone]);
  return controllerRef;
};
const playFrameSweep = (
  controller,
  { direction, duration, midpoint, onComplete, onMidpoint, outroMs },
) => {
  let animationFrame = 0;
  let midpointReached = false;
  let cancelled = false;
  const startedAt = performance.now();
  const startTravel = controller.getTravel();
  const sweepMs = Math.max(MIN_PHASE_MS, duration * (1 - startTravel));
  controller.setDirection(direction);
  controller.setOpacity(VISIBLE_OPACITY);
  const finishSweep = () => {
    const outroStartedAt = performance.now();
    const fadeOut = () => {
      if (cancelled) {
        return;
      }
      const outroRaw = clamp01((performance.now() - outroStartedAt) / outroMs);
      controller.setOpacity(VISIBLE_OPACITY * (1 - easeOpacityOut(outroRaw)));
      if (outroRaw < 1) {
        animationFrame = requestAnimationFrame(fadeOut);
        return;
      }
      controller.setOpacity(HIDDEN_OPACITY);
      controller.setTravel(0);
      onComplete();
    };
    animationFrame = requestAnimationFrame(fadeOut);
  };
  const advance = () => {
    if (cancelled) {
      return;
    }
    const raw = clamp01((performance.now() - startedAt) / sweepMs);
    const nextTravel = startTravel + (1 - startTravel) * easePrismTravel(raw);
    controller.setTravel(nextTravel);
    if (!(midpointReached || nextTravel < midpoint)) {
      midpointReached = true;
      onMidpoint();
    }
    if (raw < 1) {
      animationFrame = requestAnimationFrame(advance);
      return;
    }
    if (!midpointReached) {
      onMidpoint();
    }
    controller.setTravel(1);
    finishSweep();
  };
  animationFrame = requestAnimationFrame(advance);
  return {
    cancel: () => {
      cancelled = true;
      cancelAnimationFrame(animationFrame);
    },
  };
};

function PrismSweepTransition({ scene, transitionKey }) {
  const canvasRef = useRef(null);
  const container = useRef(null);
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(scene);
  const [active, setActive] = useState(false);

  const controllerRef = useShaderController({ canvasRef, direction: "left", tone: "prism" });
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
    controller.setTravel(0);
    const playback = playFrameSweep(controller, {
      direction: "left",
      duration: DEFAULT_DURATION_MS,
      midpoint: CONTENT_SWAP_RATIO,
      onMidpoint: swap,
      onComplete: finish,
      outroMs: OUTRO_MS,
    });
    return () => {
      playback.cancel();
      controller.setOpacity(0);
    };
  }, [scene, transitionKey, reduce]);
  return (
    <div
      ref={container}
      data-transitioning={active}
      style={{ position: "absolute", inset: 0, isolation: "isolate" }}
    >
      <img alt={current.alt} src={current.src} />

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
  if (id === 6) {
    ctx.strokeStyle = "#ffe5cabb";
    for (const r of [208, 215, 221, 242]) {
      ctx.beginPath();
      ctx.ellipse(sunX, sunY, r, r * 0.125, -0.34, -0.3, Math.PI + 0.3);
      ctx.lineWidth = r === 215 ? 8 : 2;
      ctx.stroke();
    }
  }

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
    id: 6,
    title: "北境星环",
    alt: "群峰与湖面上空带光环的行星",
    sunX: 650,
    sunY: 199,
    radius: 105,
    colors: ["#161756", "#5065ca", "#f6759e", "#8650a0", "#2c2877", "#0c1037"],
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
  const [index, setIndex] = useState(0);

  const scene = useMemo(() => ({ ...scenes[index], src: landscape(scenes[index]) }), [index]);
  return (
    <section className="su-prism-sweep-reveal" aria-label="棱镜扫光切换">
      <style>{styles}</style>
      <div className="reveal-window">
        <PrismSweepTransition scene={scene} transitionKey={run} />
      </div>
      <div className="reveal-controls">
        <strong aria-live="polite">
          {scene.title}
          <small>{String(index + 1).padStart(2, "0")} / 03</small>
        </strong>
        <div>
          <button type="button" className="replay" onClick={() => replay((n) => n + 1)}>
            <RotateCcw size={15} aria-hidden="true" />
            重播扫光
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
.su-prism-sweep-reveal {
 width:min(100%,740px,calc((100dvh - 88px) * 2.45));
 color:#edf2ff;
 font: 500 14px/1.3 system-ui,sans-serif;
}
.su-prism-sweep-reveal .reveal-window {
 position:relative;
 isolation:isolate;
 width:100%;
 height:min(calc(100dvh - 88px),390px,50vw);
 border-radius:16px;
 overflow:hidden;
 background:#151e31;
}
.su-prism-sweep-reveal :is(img,canvas){ position:absolute;inset:0;width:100%;height:100%;object-fit:cover; }
.su-prism-sweep-reveal .reveal-controls,.su-prism-sweep-reveal .reveal-controls :is(div,label,button,strong) {
 display:flex;align-items:center;gap:8px;
}
.su-prism-sweep-reveal .reveal-controls {margin-top:14px;justify-content:space-between;}
.su-prism-sweep-reveal strong {font-size:15px;letter-spacing:.06em;}
.su-prism-sweep-reveal small {opacity:.7;font:12px ui-monospace,monospace;letter-spacing:0;}
.su-prism-sweep-reveal :is(button,select) { cursor:pointer; border:1px solid #46536a;background:#202b40;color:inherit;height:38px;padding:0 14px;border-radius:22px;}
.su-prism-sweep-reveal :is(button,select):hover {background:#31405c;}
.su-prism-sweep-reveal :is(.replay,[aria-pressed=true]) {background:#1a73e8;color:#fff;border-color:transparent;}
.su-prism-sweep-reveal :is(.replay,[aria-pressed=true]):hover{background:#1765cc;}
.su-prism-sweep-reveal :focus-visible {outline:2px solid #669df6;outline-offset:2px;}
@media (max-width:560px),(max-height:330px){
 .su-prism-sweep-reveal{width:min(100%,calc((100dvh - 76px) * 2.5));font-size:13px;}
 .su-prism-sweep-reveal .reveal-window {height:min(calc(100dvh - 76px),50vw);border-radius:12px;}
 .su-prism-sweep-reveal .reveal-controls {margin-top:10px;}
 .su-prism-sweep-reveal :is(button,select){height:34px;padding:0 10px;}
}
@media(max-width:390px){
 .su-prism-sweep-reveal small {display:none;}
 .su-prism-sweep-reveal .reveal-controls {flex-wrap:wrap;}
 .su-prism-sweep-reveal .reveal-window {height:min(calc(100dvh - 120px),50vw);}
}

`;
