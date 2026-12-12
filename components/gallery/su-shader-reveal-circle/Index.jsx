/*MIT License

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
// Adapted from SmoothUI/shader-reveal-transition. Use the incoming image
// as a texture, so each mask reveals the actual pixels over the previous frame.
import React, { useEffect, useRef, useState } from "react";
import "./reveal.css";

const variants = [
  ["circle", "圆形扩散", 2],
  ["noise", "噪点去雾", 0],
  ["stripes", "条纹扫描", 6],
  ["luma", "亮度蒙版", 4],
];
const MAX_DPR = 2;
const DURATION_MS = 1080;
const STRIP = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
const VERTEX_SHADER =
  "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uImage;
uniform vec2 uRes;
uniform vec2 uImageRes;
uniform float uProgress;
uniform float uVariant;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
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

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  // Match object-fit: cover on the resting image, including wide, short cards.
  vec2 scale = uRes / uImageRes;
  vec2 sampleUV = (uv - 0.5) * scale / max(scale.x, scale.y) + 0.5;
  vec4 pixel = texture2D(uImage, sampleUV);
  float t = smoothstep(0.0, 1.0, uProgress);
  float gate;
  float softness;
  vec3 edge;

  if (uVariant < 1.0) {
    // Noise: two scales of turbulence break up a diagonal front.
    float n1 = noise(uv * vec2(18.0, 12.0) + uProgress * 0.42);
    float n2 = noise(uv * vec2(52.0, 44.0) - uProgress * 0.18);
    gate = uv.x * 0.38 + uv.y * 0.16 + n1 * 0.34 + n2 * 0.12;
    softness = 0.09;
    edge = mix(vec3(1.0, 0.10, 0.55), vec3(0.18, 1.0, 0.78), n1);
  } else if (uVariant < 3.0) {
    // Circle: use pixel distances for a round wavefront at every aspect ratio.
    gate = 2.0 * length((uv - 0.5) * uRes) / length(uRes);
    gate += (noise(uv * 9.0 + uProgress * 0.25) - 0.5) * 0.035;
    softness = 0.045;
    edge = mix(vec3(1.0, 0.22, 0.58), vec3(1.0, 0.75, 0.32), uv.y);
  } else if (uVariant < 5.0) {
    // Luma: reveal highlights first, then midtones and finally the shadows.
    gate = 1.0 - dot(pixel.rgb, vec3(0.2126, 0.7152, 0.0722));
    softness = 0.115;
    edge = vec3(1.0, 0.85, 0.54);
  } else {
    // Stripes: stagger the opening of adjacent vertical shutters.
    float stripe = fract(uv.x * 24.0);
    gate = 0.62 * uv.x + 0.32 * stripe + 0.06 * uv.y;
    softness = 0.025;
    edge = mix(vec3(1.0, 0.15, 0.55), vec3(0.12, 0.88, 1.0), stripe);
  }

  float front = mix(-softness - 0.02, 1.02 + softness, t);
  float mask = smoothstep(gate - softness, gate + softness, front);
  float glow = 4.0 * mask * (1.0 - mask);
  float alpha = mask * pixel.a;
  gl_FragColor = vec4(mix(pixel.rgb, edge, 0.58 * glow) * alpha, alpha);
}
`;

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
function artwork(i) {
  const palette = [
    ["#fac38b", "#b65170", "#502952"],
    ["#9af2df", "#548fbd", "#292a65"],
    ["#f5dd90", "#6bac91", "#244f64"],
    ["#efb6ee", "#966cb2", "#352752"],
  ][i % 4];
  const [sky, hills, water] = palette;
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="330" viewBox="0 0 640 330"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${hills}"/></linearGradient></defs><path fill="url(#s)" d="M0 0h640v330H0z"/><circle cx="${170 + (i % 4) * 75}" cy="95" r="43" fill="#fff4ce"/><path fill="${hills}" d="M0 220Q85 190 142 130T310 168T505 150T640 143V330H0Z"/><path fill="${water}" d="M0 240Q110 160 230 206T460 221T640 195V330H0Z"/></svg>`,
    )
  );
}
const images = Array.from({ length: 4 }, (_, i) => artwork(i));

function createController(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (vertex && fragment && program) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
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
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const uRes = gl.getUniformLocation(program, "uRes");
  const uImageRes = gl.getUniformLocation(program, "uImageRes");
  const uProgress = gl.getUniformLocation(program, "uProgress");
  const uVariant = gl.getUniformLocation(program, "uVariant");
  return {
    prepare(image, variant) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.uniform2f(uImageRes, image.naturalWidth, image.naturalHeight);
      gl.uniform1f(uVariant, variant);
    },
    draw(progress) {
      resize(canvas, gl);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uProgress, progress);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    destroy() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export default function Demo() {
  const canvas = useRef(null);
  const controller = useRef(null);
  const [frame, setFrame] = useState(0);
  const [variant, setVariant] = useState(variants[0]);
  const [playing, setPlaying] = useState(false);
  const [fallback, setFallback] = useState(false);
  const cancel = useRef(null);

  useEffect(() => () => {
    cancel.current?.();
    controller.current?.destroy();
  }, []);

  function reveal(nextVariant) {
    cancel.current?.();
    setVariant(nextVariant);
    const next = (frame + 1) % images.length;
    function finish() {
      setPlaying(false);
      setFrame(next);
      cancel.current = null;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || fallback) {
      finish();
      return;
    }

    // Allocate one context on demand. No rendering loop runs between clicks.
    const renderer = controller.current ??= createController(canvas.current);
    if (!renderer) {
      setFallback(true);
      finish();
      return;
    }
    const image = new Image();
    let animation;
    image.onload = () => {
      renderer.prepare(image, nextVariant[2]);
      const start = performance.now();
      function tick(now) {
        const progress = Math.max(0, (now - start) / DURATION_MS);
        if (progress >= 1) return finish();
        renderer.draw(progress);
        animation = requestAnimationFrame(tick);
      }
      setPlaying(true);
      tick(start);
    };
    image.onerror = finish;
    image.src = images[next];
    cancel.current = () => {
      image.onload = image.onerror = null;
      cancelAnimationFrame(animation);
    };
  }

  return (
    <div className="reveal-demo">
      <button type="button" className="reveal-art" aria-label="切换画幅"
        onClick={() => reveal(variant)} data-transitioning={playing} data-variant={variant[0]}>
        <img src={images[frame]} alt="山间暮色" />
        <canvas ref={canvas} aria-hidden="true" />
        <span>切换画幅 ↻</span>
      </button>
      <div className="reveal-modes" role="group" aria-label="揭示算法">
        {variants.map(option => (
          <button type="button" key={option[0]} aria-pressed={variant === option}
            onClick={() => reveal(option)}>{option[1]}</button>
        ))}
      </div>
      {fallback && <p role="status">WebGL 不可用，已直接切换画幅。</p>}
    </div>
  );
}
