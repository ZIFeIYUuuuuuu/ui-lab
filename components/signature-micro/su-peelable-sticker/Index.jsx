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
import React from "react";
import { useRef as useRef3 } from "react";

import { useReducedMotion } from "motion/react";
import { useEffect as useEffect2, useRef as useRef2, useState } from "react";

import { useCallback, useEffect, useRef } from "react";
function useMaterialAudio(enabled) {
  const live = useRef(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  useEffect(() => {
    if (live.current) {
      live.current.master.gain.value = enabled ? 0.28 : 0;
    }
  }, [enabled]);
  useEffect(
    () => () => {
      const output = live.current;
      live.current = null;
      if (output && output.context.state !== "closed") {
        output.context.close().catch(() => void 0);
      }
    },
    [],
  );
  return useCallback(() => {
    if (!enabledRef.current || typeof AudioContext === "undefined") {
      return null;
    }
    try {
      if (!live.current) {
        const context = new AudioContext();
        const master = context.createGain();
        master.gain.value = 0.28;
        master.connect(context.destination);
        live.current = { context, master };
      }
      if (live.current.context.state === "suspended") {
        live.current.context.resume().catch(() => void 0);
      }
      return live.current;
    } catch {
      return null;
    }
  }, []);
}

var noise = null;
var noiseFor = (context) => {
  if (noise?.sampleRate === context.sampleRate) {
    return noise;
  }
  const length = context.sampleRate * 2;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noise = buffer;
  return buffer;
};
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var grain = (
  { context, master },
  { at, duration, frequency, gain, q, type = "bandpass" },
) => {
  const source = context.createBufferSource();
  source.buffer = noiseFor(context);
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const amp = context.createGain();
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(gain, at + 5e-4);
  amp.gain.exponentialRampToValueAtTime(1e-4, at + duration);
  source.connect(filter).connect(amp).connect(master);
  source.start(at, Math.random() * 1.8, duration + 0.01);
};
function createPeelSounds(synthOutput) {
  const playPeelStart = () => {
    const out = synthOutput();
    if (!out) {
      return;
    }
    const now = out.context.currentTime;
    const count = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      grain(out, {
        at: now + i * (3e-3 + Math.random() * 7e-3),
        duration: 8e-3 + Math.random() * 0.012,
        frequency: 2400 * (0.6 + Math.random() * 0.9),
        gain: 0.2 + Math.random() * 0.3,
        q: 1.3,
      });
    }
  };
  const startRasp = () => {
    const out = synthOutput();
    if (!out) {
      return null;
    }
    const { context, master } = out;
    const source = context.createBufferSource();
    source.buffer = noiseFor(context);
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.9;
    filter.frequency.value = 1100;
    const amp = context.createGain();
    amp.gain.value = 0;
    source.connect(filter).connect(amp).connect(master);
    source.start();
    return {
      stop: () => {
        const now = context.currentTime;
        amp.gain.setTargetAtTime(0, now, 0.03);
        source.stop(now + 0.2);
      },
      update: (speed) => {
        const now = context.currentTime;
        filter.frequency.setTargetAtTime(
          1300 * (0.8 + clamp(speed / 1500, 0, 0.6)),
          now,
          0.02,
        );
        amp.gain.setTargetAtTime(clamp(speed / 900, 0, 1) * 0.3, now, 0.025);
      },
    };
  };
  const playStick = (strength = 1) => {
    const out = synthOutput();
    if (!out) {
      return;
    }
    const { context, master } = out;
    const at = context.currentTime + 1e-3;
    const level = clamp(strength, 0.2, 1.2);
    grain(out, {
      at,
      duration: 0.018,
      frequency: 3400,
      gain: 0.4 * level,
      q: 0.7,
      type: "lowpass",
    });
    const thump = context.createOscillator();
    thump.frequency.setValueAtTime(150, at);
    thump.frequency.exponentialRampToValueAtTime(90, at + 0.03);
    const amp = context.createGain();
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(0.45 * level, at + 2e-3);
    amp.gain.exponentialRampToValueAtTime(1e-4, at + 0.08);
    thump.connect(amp).connect(master);
    thump.start(at);
    thump.stop(at + 0.12);
  };
  const playFlip = () => {
    const out = synthOutput();
    if (!out) {
      return;
    }
    const now = out.context.currentTime + 1e-3;
    grain(out, {
      at: now,
      duration: 0.09,
      frequency: 1400,
      gain: 0.22,
      q: 0.7,
      type: "lowpass",
    });
    grain(out, {
      at: now + 0.01,
      duration: 0.05,
      frequency: 3600,
      gain: 0.06,
      q: 1.1,
    });
  };
  const playPop = () => {
    const out = synthOutput();
    if (!out) {
      return;
    }
    const now = out.context.currentTime;
    for (let i = 0; i < 6; i++) {
      grain(out, {
        at: now + i * (2e-3 + Math.random() * 5e-3),
        duration: 6e-3 + Math.random() * 0.01,
        frequency: 2600 * (0.6 + Math.random() * 0.9),
        gain: 0.25 + Math.random() * 0.3,
        q: 1.3,
      });
    }
    grain(out, {
      at: now + 4e-3,
      duration: 0.03,
      frequency: 1800,
      gain: 0.5,
      q: 1.4,
    });
  };
  const playWhoosh = (level = 0.7, duration = 0.22) => {
    const out = synthOutput();
    if (!out) {
      return;
    }
    const { context, master } = out;
    const now = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = noiseFor(context);
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(500, now);
    filter.frequency.exponentialRampToValueAtTime(1800, now + duration * 0.5);
    filter.frequency.exponentialRampToValueAtTime(700, now + duration);
    const amp = context.createGain();
    amp.gain.setValueAtTime(0, now);
    amp.gain.linearRampToValueAtTime(0.09 * level, now + duration * 0.35);
    amp.gain.exponentialRampToValueAtTime(1e-4, now + duration);
    source.connect(filter).connect(amp).connect(master);
    source.start(now, Math.random(), duration + 0.02);
  };
  const playTear = (length) => {
    const out = synthOutput();
    if (!out) {
      return;
    }
    const now = out.context.currentTime;
    const duration = clamp(length / 700, 0.07, 0.3);
    const count = Math.round(duration * 240);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      grain(out, {
        at: now + duration * t + Math.random() * 3e-3,
        duration: 4e-3 + Math.random() * 0.01,
        frequency: 2400 * (0.35 + Math.random() * 0.9),
        gain: (0.3 + Math.random() * 0.6) * 0.5 * (1 - t * 0.45),
        q: 0.8 + Math.random() * 1.6,
      });
    }
    grain(out, {
      at: now,
      duration: duration * 1.1,
      frequency: 1100,
      gain: 0.16,
      q: 0.6,
    });
  };
  return {
    playFlip,
    playPeelStart,
    playPop,
    playStick,
    playTear,
    playWhoosh,
    startRasp,
  };
}

var cn = (...args) =>
  args
    .flatMap((a) =>
      typeof a === "string" ? [a] : Object.keys(a || {}).filter((k) => a[k]),
    )
    .join(" ");
var TAP_SLOP = 5;
var ROOM = 48;
var LIGHT = (() => {
  const l = [-0.35, -0.55, 1];
  const n = Math.hypot(...l);
  return [l[0] / n, l[1] / n, l[2] / n];
})();
var FLAT = 2e-3;
var LIFT = 26;
var TEAR_SPEED = 2400;
var dot = (a, b) => a[0] * b[0] + a[1] * b[1];
var clamp2 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
var smooth = (from, to, dt, rate) =>
  from + (to - from) * (1 - Math.exp(-dt * rate));
var smoothstep = (a, b, v) => {
  const t = clamp2((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
var rotate = ([x, y], a) => [
  x * Math.cos(a) - y * Math.sin(a),
  x * Math.sin(a) + y * Math.cos(a),
];
var clip = (points, keep) => {
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const da = keep(a);
    const db = keep(b);
    if (da >= 0) {
      out.push(a);
    }
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
};
var rect = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
var area = (points) => {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[(i + 1) % points.length];
    sum += x0 * y1 - x1 * y0;
  }
  return Math.abs(sum) / 2;
};
var polygon = (points) =>
  points.length < 3
    ? "polygon(0 0, 0 0, 0 0)"
    : `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
var along = (w, h, n, fold, stops) => {
  const angle = (Math.atan2(n[0], -n[1]) * 180) / Math.PI;
  const length = Math.abs(w * n[0]) + Math.abs(h * n[1]) || 1;
  const at = (fold - dot([w / 2, h / 2], n)) / length + 0.5;
  const list = stops
    .map(([color, px]) => `${color} ${((at + px / length) * 100).toFixed(3)}%`)
    .join(", ");
  return `linear-gradient(${angle.toFixed(3)}deg, ${list})`;
};
var totalRotation = (element) => {
  let angle = 0;
  let node = element;
  for (let depth = 0; node && depth < 6; depth++) {
    const style = getComputedStyle(node);
    if (style.rotate && style.rotate !== "none") {
      const value = Number.parseFloat(style.rotate);
      angle += style.rotate.endsWith("rad") ? value : (value * Math.PI) / 180;
    }
    if (style.transform && style.transform !== "none") {
      const m = new DOMMatrix(style.transform);
      angle += Math.atan2(m.b, m.a);
    }
    node = node.parentElement;
  }
  return angle;
};
var toFrame = (element, clientX, clientY) => {
  const r = element.getBoundingClientRect();
  const w = element.offsetWidth;
  const h = element.offsetHeight;
  const a = totalRotation(element);
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const scale = r.width / (w * Math.abs(cos) + h * Math.abs(sin)) || 1;
  const dx = (clientX - (r.left + r.width / 2)) / scale;
  const dy = (clientY - (r.top + r.height / 2)) / scale;
  return [dx * cos + dy * sin + w / 2, -dx * sin + dy * cos + h / 2];
};
function getCanvasOffsetLimits(anchor, bounds, centre, margin) {
  if (!bounds) {
    return (x, y) => [x, y];
  }
  const box = bounds.getBoundingClientRect();
  const [left, top] = toFrame(anchor, box.left, box.top);
  const [right, bottom] = toFrame(anchor, box.right, box.bottom);
  const paddingX = Math.min(margin, (right - left) / 2);
  const paddingY = Math.min(margin, (bottom - top) / 2);
  return (x, y) => [
    clamp2(x, left + paddingX - centre[0], right - paddingX - centre[0]),
    clamp2(y, top + paddingY - centre[1], bottom - paddingY - centre[1]),
  ];
}
var tearEdge = (poly, n, fold, path) => {
  const onLine = (p) => Math.abs(dot(p, n) - fold) < 0.01;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (!(onLine(a) && onLine(b))) {
      continue;
    }
    let points;
    let shared = path;
    if (shared) {
      const forward =
        Math.hypot(a[0] - shared.from[0], a[1] - shared.from[1]) < 0.5;
      points = forward ? shared.points : [...shared.points].reverse();
    } else {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const count = Math.max(2, Math.floor(length / 6));
      let drift = 0;
      points = [];
      for (let k = 1; k < count; k++) {
        drift = clamp2(drift + (Math.random() - 0.5) * 2.6, -3.2, 3.2);
        const t = k / count;
        const fibre = Math.random() < 0.18 ? (Math.random() - 0.5) * 3 : 0;
        points.push([
          a[0] + (b[0] - a[0]) * t + n[0] * (drift + fibre),
          a[1] + (b[1] - a[1]) * t + n[1] * (drift + fibre),
        ]);
      }
      shared = { from: a, points, to: b };
    }
    return {
      path: shared,
      poly: [...poly.slice(0, i + 1), ...points, ...poly.slice(i + 1)],
    };
  }
  return { path, poly };
};
function StickerPiece({
  anchorRef,
  back,
  backClassName,
  boundsRef,
  children,
  first,
  hold,
  label,
  onMove,
  onTear,
  shape,
  sounds,
  tearable,
}) {
  const reduce = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const refs = {
    backShade: useRef2(null),
    crease: useRef2(null),
    flap: useRef2(null),
    flapBack: useRef2(null),
    flapFront: useRef2(null),
    front: useRef2(null),
    root: useRef2(null),
    shade: useRef2(null),
    shadowFlap: useRef2(null),
    shadowFlapShape: useRef2(null),
    shadowKeep: useRef2(null),
    shadowKeepShape: useRef2(null),
  };
  const sim = useRef2({
    angle: 0,
    dir: [Math.SQRT1_2, Math.SQRT1_2],
    fold: 0,
    grab: [0, 0],
    lift: 0,
    liftVel: 0,
    mode: "idle",
    omega: 0,
    rot: 0,
    scale: 1,
    shift: [0, 0],
    vel: 0,
  });
  const pointer = useRef2({ at: [0, 0], t: 0, vel: [0, 0] });
  const press = useRef2(null);
  const rasp = useRef2(null);
  const peeled = useRef2(false);
  const frame = useRef2(0);
  const last = useRef2(0);
  const shapeRef = useRef2(shape);
  shapeRef.current = shape;
  const latest = useRef2({ onMove, onTear, tearable });
  latest.current = { onMove, onTear, tearable };
  const listeners = useRef2(null);
  const size = () => {
    const root = refs.root.current;
    return root ? { h: root.offsetHeight, w: root.offsetWidth } : null;
  };
  const outline = (w, h) => shapeRef.current ?? rect(0, 0, w, h);
  const parts = () => {
    const found = Object.fromEntries(
      Object.entries(refs).map(([key, ref]) => [key, ref.current]),
    );
    return Object.values(found).every(Boolean) ? found : null;
  };
  const toAnchor = (clientX, clientY) => {
    const anchor = anchorRef.current;
    return anchor ? toFrame(anchor, clientX, clientY) : null;
  };
  const toLocal = (p) => {
    const box = size();
    if (!box) {
      return null;
    }
    const s = sim.current;
    const c = [box.w / 2, box.h / 2];
    const back_ = rotate(
      [p[0] - c[0] - s.shift[0], p[1] - c[1] - s.shift[1]],
      -s.rot,
    );
    return [c[0] + back_[0] / s.scale, c[1] + back_[1] / s.scale];
  };
  const project = (s, q) => {
    const a = dot(q, s.dir) - s.fold;
    if (a <= 0 || s.angle < FLAT) {
      return q;
    }
    const shift = s.fold + a * Math.cos(s.angle) - dot(q, s.dir);
    return [q[0] + s.dir[0] * shift, q[1] + s.dir[1] * shift];
  };
  const draw = () => {
    const box = size();
    const p = parts();
    if (!(box && p)) {
      return;
    }
    const s = sim.current;
    const { w, h } = box;
    const S = outline(w, h);
    const torn = shapeRef.current !== null;
    const n = s.dir;
    const { fold, angle, lift } = s;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const lifted = angle >= FLAT;
    p.root.style.transform =
      s.shift[0] || s.shift[1] || s.rot || s.scale !== 1
        ? `translate(${s.shift[0].toFixed(2)}px, ${s.shift[1].toFixed(2)}px) rotate(${s.rot.toFixed(5)}rad) scale(${s.scale.toFixed(4)})`
        : "";
    const base = torn ? S : rect(-ROOM, -ROOM, w + ROOM, h + ROOM);
    const keep = lifted ? clip(base, (q) => fold + 0.5 - dot(q, n)) : base;
    p.front.style.clipPath = lifted || torn ? polygon(keep) : "";
    if (lift > 0.4) {
      const flatPart = lifted ? clip(S, (q) => fold - dot(q, n)) : S;
      p.shadowKeepShape.style.clipPath = polygon(
        flatPart.map((q) => [
          q[0] - LIGHT[0] * lift * 0.6,
          q[1] - LIGHT[1] * lift * 0.6,
        ]),
      );
      p.shadowKeep.style.filter = `blur(${(2 + lift * 0.3).toFixed(1)}px)`;
      p.shadowKeep.style.opacity = (0.32 / (1 + lift / 50)).toFixed(3);
      p.shadowKeep.style.visibility = "visible";
    } else {
      p.shadowKeep.style.visibility = "hidden";
    }
    if (!lifted) {
      p.flap.style.visibility = "hidden";
      p.shadowFlap.style.visibility = "hidden";
      return;
    }
    p.flap.style.transformOrigin = `${(n[0] * fold).toFixed(2)}px ${(n[1] * fold).toFixed(2)}px`;
    p.flap.style.transform = `rotate3d(${(-n[1]).toFixed(5)}, ${n[0].toFixed(5)}, 0, ${(-angle).toFixed(5)}rad)`;
    p.flap.style.visibility = "visible";
    const nb = [-n[0], n[1]];
    const foldB = fold - w * n[0];
    const mask = along(w, h, n, fold, [
      ["transparent", -0.5],
      ["#000", 0.5],
    ]);
    const maskB = along(w, h, nb, foldB, [
      ["transparent", -0.5],
      ["#000", 0.5],
    ]);
    p.flapFront.style.maskImage = mask;
    p.flapFront.style.webkitMaskImage = mask;
    p.flapBack.style.maskImage = maskB;
    p.flapBack.style.webkitMaskImage = maskB;
    p.flapFront.style.clipPath = torn ? polygon(S) : "";
    p.flapBack.style.clipPath = torn
      ? polygon(S.map(([x, y]) => [w - x, y]))
      : "";
    const lit = (side) =>
      clamp2(
        (side *
          (-n[0] * sin * LIGHT[0] - n[1] * sin * LIGHT[1] + cos * LIGHT[2])) /
          LIGHT[2],
        0,
        1,
      );
    p.shade.style.opacity = (0.5 - 0.5 * lit(1)).toFixed(3);
    p.backShade.style.opacity = (0.16 - 0.16 * lit(-1)).toFixed(3);
    const reach = Math.max(0, Math.max(...S.map((q) => dot(q, n))) - fold);
    p.crease.style.backgroundImage = along(w, h, nb, foldB, [
      ["rgb(0 0 0 / 0.22)", 0],
      ["rgb(0 0 0 / 0.06)", 4],
      ["rgb(0 0 0 / 0)", 12],
      ["rgb(0 0 0 / 0)", Math.max(13, reach * 0.7)],
      ["rgb(0 0 0 / 0.06)", Math.max(14, reach)],
    ]);
    const cast = clip(S, (q) => dot(q, n) - fold).map((q) => {
      const a = dot(q, n) - fold;
      const slide = fold + a * cos - dot(q, n);
      const height = a * sin + lift;
      return [
        q[0] + n[0] * slide - LIGHT[0] * height * 0.5,
        q[1] + n[1] * slide - LIGHT[1] * height * 0.5,
      ];
    });
    p.shadowFlapShape.style.clipPath = polygon(cast);
    const rise = reach * Math.max(0, sin) * 0.5 + lift;
    p.shadowFlap.style.filter = `blur(${(2.5 + rise * 0.15).toFixed(1)}px)`;
    p.shadowFlap.style.opacity = (
      (0.3 * smoothstep(0.04, 0.5, angle)) /
      (1 + rise / 120)
    ).toFixed(3);
    p.shadowFlap.style.visibility = "visible";
  };
  const stopRasp = () => {
    rasp.current?.stop();
    rasp.current = null;
  };
  const detach = (s, box) => {
    const S = outline(box.w, box.h);
    s.fold = Math.min(...S.map((q) => dot(q, s.dir))) - 0.5;
    s.mode = "held";
    s.vel = 0;
    stopRasp();
    sounds.playPop();
    sounds.playWhoosh(0.7);
  };
  const tear = (s, box) => {
    const S = outline(box.w, box.h);
    const n = s.dir;
    const keep = clip(S, (q) => s.fold - dot(q, n));
    const torn = clip(S, (q) => dot(q, n) - s.fold);
    const whole = area(S);
    if (area(keep) < whole * 0.15 || area(torn) < whole * 0.15) {
      return false;
    }
    const first_ = tearEdge(keep, n, s.fold, null);
    const second = tearEdge(torn, n, s.fold, first_.path);
    const length = first_.path
      ? Math.hypot(
          first_.path.to[0] - first_.path.from[0],
          first_.path.to[1] - first_.path.from[1],
        )
      : 200;
    stopRasp();
    sounds.playTear(length);
    const handoff = {
      angle: s.angle,
      dir: n,
      fold: s.fold,
      grab: s.grab,
      pointer: pointer.current.at,
      rot: s.rot,
      shift: s.shift,
    };
    s.angle = 0;
    s.mode = "idle";
    press.current = null;
    peeled.current = true;
    listeners.current?.();
    latest.current.onTear(first_.poly, second.poly, handoff);
    return true;
  };
  const stepPeel = (s, dt, box) => {
    const local = toLocal(pointer.current.at);
    if (!local) {
      return;
    }
    const dx = s.grab[0] - local[0];
    const dy = s.grab[1] - local[1];
    const d = Math.hypot(dx, dy);
    const prevFold = s.fold;
    const prevAngle = s.angle;
    if (d < 0.5) {
      s.angle = smooth(s.angle, 0, dt, 24);
      return;
    }
    const k = 1 - Math.exp(-dt * 28);
    const nx = s.dir[0] + (dx / d - s.dir[0]) * k;
    const ny = s.dir[1] + (dy / d - s.dir[1]) * k;
    const len = Math.hypot(nx, ny) || 1;
    s.dir = [nx / len, ny / len];
    const lip = clamp2(Math.min(box.w, box.h) * 0.22, 20, 64);
    const pulled = Math.max(0, dot(s.grab, s.dir) - dot(local, s.dir));
    const depth = Math.max(lip, pulled / 2);
    const wantAngle = Math.acos(clamp2(1 - pulled / depth, -1, 1));
    const wantFold = dot(s.grab, s.dir) - depth;
    s.fold = s.angle < FLAT * 2 ? wantFold : smooth(s.fold, wantFold, dt, 24);
    s.angle = reduce ? wantAngle : smooth(s.angle, wantAngle, dt, 24);
    const speed = Math.hypot(...pointer.current.vel);
    if (
      latest.current.tearable &&
      speed > TEAR_SPEED &&
      s.angle > 1.1 &&
      tear(s, box)
    ) {
      return;
    }
    const S = outline(box.w, box.h);
    if (s.fold <= Math.min(...S.map((q) => dot(q, s.dir))) + 0.5) {
      detach(s, box);
      return;
    }
    rasp.current?.update(
      (Math.abs(s.fold - prevFold) + Math.abs(s.angle - prevAngle) * 40) / dt,
    );
  };
  const stepHeld = (s, dt, box) => {
    const k = 170;
    s.vel += (-k * s.angle - 2 * Math.sqrt(k) * 0.85 * s.vel) * dt;
    s.angle = Math.max(0, s.angle + s.vel * dt);
    if (reduce) {
      s.angle = 0;
    }
    s.lift = reduce ? LIFT : smooth(s.lift, LIFT, dt, 14);
    s.scale = 1 + s.lift / 520;
    const c = [box.w / 2, box.h / 2];
    const q = project(s, s.grab);
    const arm = rotate(
      [(q[0] - c[0]) * s.scale, (q[1] - c[1]) * s.scale],
      s.rot,
    );
    const reach = Math.hypot(...arm);
    if (!reduce && reach > 4) {
      const [vx, vy] = pointer.current.vel;
      const torque = (arm[0] * vy - arm[1] * vx) / reach;
      s.omega += torque * 0.012 * Math.min(reach / 110, 1) * dt;
    }
    s.omega += -s.rot * 5 * dt;
    s.omega *= Math.exp(-4.5 * dt);
    s.rot += s.omega * dt;
    const placed = rotate(
      [(q[0] - c[0]) * s.scale, (q[1] - c[1]) * s.scale],
      s.rot,
    );
    const { at } = pointer.current;
    s.shift = [at[0] - c[0] - placed[0], at[1] - c[1] - placed[1]];
  };
  const stepDrop = (s, dt) => {
    if (reduce) {
      s.angle = 0;
      s.lift = 0;
      s.scale = 1;
      s.omega = 0;
      return false;
    }
    const k = 170;
    s.vel += (-k * s.angle - 2 * Math.sqrt(k) * 0.85 * s.vel) * dt;
    s.angle = Math.max(0, s.angle + s.vel * dt);
    const steps = 4;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      s.liftVel += (-260 * s.lift - 2 * Math.sqrt(260) * 0.55 * s.liftVel) * h;
      s.lift += s.liftVel * h;
      if (s.lift < 0) {
        s.lift = 0;
        const impact = -s.liftVel;
        if (impact > 20) {
          sounds.playStick(clamp2(impact / 260, 0.2, 1.1));
        }
        s.liftVel = impact * 0.25 < 18 ? 0 : impact * 0.25;
      }
    }
    s.scale = 1 + s.lift / 520;
    s.omega += -s.rot * 4 * dt;
    s.omega *= Math.exp(-9 * dt);
    s.rot += s.omega * dt;
    return !(
      s.lift < 0.05 &&
      Math.abs(s.liftVel) < 0.5 &&
      s.angle < 4e-3 &&
      Math.abs(s.omega) < 2e-3
    );
  };
  const stepSettle = (s, dt) => {
    if (reduce) {
      s.angle = 0;
      s.vel = 0;
      return false;
    }
    const stiffness = 210;
    const damping = 2 * Math.sqrt(stiffness) * 0.38;
    const steps = 4;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      s.vel += (-stiffness * s.angle - damping * s.vel) * h;
      s.angle += s.vel * h;
      if (s.angle < 0) {
        s.angle = 0;
        const impact = -s.vel;
        if (impact > 0.6) {
          sounds.playStick(clamp2(impact / 9, 0.15, 1.1));
        }
        s.vel = impact * 0.28 < 0.5 ? 0 : impact * 0.28;
      }
    }
    return !(Math.abs(s.vel) < 0.03 && s.angle < 4e-3);
  };
  const step = (s, dt, box) => {
    switch (s.mode) {
      case "peel":
        stepPeel(s, dt, box);
        return true;
      case "held":
        stepHeld(s, dt, box);
        return true;
      case "drop":
        if (stepDrop(s, dt)) {
          return true;
        }
        Object.assign(s, {
          angle: 0,
          lift: 0,
          liftVel: 0,
          mode: "idle",
          omega: 0,
          scale: 1,
          vel: 0,
        });
        latest.current.onMove();
        return false;
      case "settle":
        if (stepSettle(s, dt)) {
          return true;
        }
        Object.assign(s, { angle: 0, mode: "idle", vel: 0 });
        return false;
      default:
        return false;
    }
  };
  const tick = (now) => {
    const dt = Math.min(0.05, (now - (last.current || now)) / 1e3) || 1 / 60;
    last.current = now;
    const box = size();
    const running = box ? step(sim.current, dt, box) : false;
    draw();
    frame.current = running ? requestAnimationFrame(tick) : 0;
  };
  const run = () => {
    if (!frame.current) {
      last.current = 0;
      frame.current = requestAnimationFrame(tick);
    }
  };
  const release = () => {
    const s = sim.current;
    stopRasp();
    if (s.mode === "held") {
      const anchor = anchorRef.current;
      const box = size();
      if (anchor && box && boundsRef?.current) {
        const outlinePoints = outline(box.w, box.h);
        const xs = outlinePoints.map(([x]) => x);
        const ys = outlinePoints.map(([, y]) => y);
        const centre = [
          (Math.min(...xs) + Math.max(...xs)) / 2,
          (Math.min(...ys) + Math.max(...ys)) / 2,
        ];
        s.shift = getCanvasOffsetLimits(
          anchor,
          boundsRef.current,
          centre,
          24,
        )(...s.shift);
      }
      s.mode = "drop";
      s.liftVel = 0;
      sounds.playWhoosh(0.4, 0.16);
    } else if (s.mode === "peel") {
      s.vel = 0;
      s.mode = "settle";
    }
    run();
  };
  const track = (event) => {
    const at = toAnchor(event.clientX, event.clientY);
    if (!at) {
      return;
    }
    const p = pointer.current;
    const now = performance.now();
    const dt = Math.max(1, now - p.t) / 1e3;
    const k = 1 - Math.exp(-dt * 30);
    p.vel = [
      p.vel[0] + ((at[0] - p.at[0]) / dt - p.vel[0]) * k,
      p.vel[1] + ((at[1] - p.at[1]) / dt - p.vel[1]) * k,
    ];
    p.at = at;
    p.t = now;
  };
  const listen = () => {
    listeners.current?.();
    const move = (event) => {
      if (event.buttons === 0) {
        up();
        return;
      }
      track(event);
      const s = sim.current;
      const pr = press.current;
      if (pr && !pr.moved && s.mode !== "held") {
        const local = toLocal(pointer.current.at);
        if (
          !local ||
          Math.hypot(local[0] - pr.start[0], local[1] - pr.start[1]) < TAP_SLOP
        ) {
          return;
        }
        pr.moved = true;
        s.angle = 0;
        s.grab = pr.start;
        s.mode = "peel";
        sounds.playPeelStart();
        rasp.current = sounds.startRasp();
      }
      run();
    };
    const up = () => {
      const pr = press.current;
      press.current = null;
      stop();
      if (!pr || pr.moved || sim.current.mode === "held") {
        peeled.current = true;
        release();
      }
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", up);
      listeners.current = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", up);
    listeners.current = stop;
  };
  useEffect2(() => {
    if (hold) {
      const s = sim.current;
      Object.assign(s, {
        angle: hold.angle,
        dir: hold.dir,
        fold: hold.fold,
        grab: hold.grab,
        rot: hold.rot,
        shift: hold.shift,
      });
      pointer.current = { at: hold.pointer, t: performance.now(), vel: [0, 0] };
      press.current = { moved: true, start: hold.grab };
      s.mode = "held";
      s.vel = 0;
      listen();
      run();
    }
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      listeners.current?.();
      stopRasp();
    };
  }, []);
  useEffect2(() => {
    draw();
  }, [shape]);
  const flip = () => {
    sounds.playFlip();
    setFlipped((value) => !value);
  };
  const onPointerDown = (event) => {
    if (event.button !== 0 || flipped) {
      return;
    }
    const at = toAnchor(event.clientX, event.clientY);
    const local = at && toLocal(at);
    const box = size();
    if (!(at && local && box)) {
      return;
    }
    pointer.current = { at, t: performance.now(), vel: [0, 0] };
    press.current = { moved: false, start: local };
    event.currentTarget.setPointerCapture(event.pointerId);
    listen();
  };
  const onClick = () => {
    if (peeled.current) {
      peeled.current = false;
      return;
    }
    flip();
  };
  const backFace = (
    <div
      className={cn(
        "size-full overflow-hidden bg-[#f4f1ea] dark:bg-[#e2ded5]",
        backClassName,
      )}
    >
      {back}
    </div>
  );
  return (
    <button
      aria-pressed={flipped}
      className={cn(
        "perspective-[1400px] pointer-events-auto block w-full cursor-grab touch-none select-none text-left focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-4 active:cursor-grabbing",
        first ? "relative" : "absolute inset-0",
      )}
      onClick={onClick}
      onPointerDown={onPointerDown}
      ref={refs.root}
      type="button"
    >
      <span className="sr-only">{label}</span>

      {/* Shadow under the sticker while it floats in the hand. */}
      <div
        aria-hidden="true"
        className="pointer-events-none invisible absolute inset-0"
        ref={refs.shadowKeep}
      >
        <div className="size-full bg-black" ref={refs.shadowKeepShape} />
      </div>

      <div
        className={cn(
          "transform-3d relative",
          !reduce &&
            "transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]",
        )}
        style={{ transform: flipped ? "rotateY(180deg)" : void 0 }}
      >
        <div className="[backface-visibility:hidden]" ref={refs.front}>
          {children}
        </div>
        <div
          aria-hidden={!flipped}
          className="[backface-visibility:hidden] absolute inset-0 [transform:rotateY(180deg)] drop-shadow-[0_6px_10px_rgb(0_0_0/0.2)]"
          style={{
            clipPath: shape
              ? polygon(
                  shape.map(([x, y]) => [
                    (refs.root.current?.offsetWidth ?? 0) - x,
                    y,
                  ]),
                )
              : void 0,
          }}
        >
          {backFace}
        </div>
      </div>

      {/* Shadow the lifted flap casts on the page. */}
      <div
        aria-hidden="true"
        className="pointer-events-none invisible absolute inset-0"
        ref={refs.shadowFlap}
      >
        <div className="size-full bg-black" ref={refs.shadowFlapShape} />
      </div>

      {/* The lifted flap: a 3D card with the sticker and its backing. */}
      <div
        aria-hidden="true"
        className="transform-3d pointer-events-none invisible absolute inset-0 will-change-transform"
        ref={refs.flap}
      >
        <div
          className="[backface-visibility:hidden] absolute inset-0 [mask-repeat:no-repeat]"
          ref={refs.flapFront}
        >
          {children}
          <div
            className="absolute inset-0 bg-black opacity-0"
            ref={refs.shade}
          />
        </div>
        <div
          className="[backface-visibility:hidden] absolute inset-0 [transform:rotateY(180deg)] [mask-repeat:no-repeat]"
          ref={refs.flapBack}
        >
          {backFace}
          <div
            className="absolute inset-0 bg-black opacity-0"
            ref={refs.backShade}
          />
          <div className="absolute inset-0" ref={refs.crease} />
        </div>
      </div>
    </button>
  );
}
function PeelableSticker({
  back,
  backClassName,
  boundsRef,
  children,
  label,
  onChange,
  sound = false,
  tearable = false,
}) {
  const sounds = createPeelSounds(useMaterialAudio(sound));
  const anchorRef = useRef2(null);
  const [pieces, setPieces] = useState([{ id: 0, shape: null }]);
  const torn = pieces.length > 1;
  const changed = () => onChange?.();
  return (
    <div className="relative" ref={anchorRef}>
      {pieces.map((piece, index) => (
        <StickerPiece
          anchorRef={anchorRef}
          back={back}
          backClassName={backClassName}
          boundsRef={boundsRef}
          first={index === 0}
          hold={piece.hold}
          key={piece.id}
          label={label}
          onMove={changed}
          onTear={(keep, tornShape, hold) => {
            setPieces((current) => [
              ...current.map((p) =>
                p.id === piece.id ? { ...p, shape: keep } : p,
              ),
              { hold, id: current.length, shape: tornShape },
            ]);
            changed();
          }}
          shape={piece.shape}
          sounds={sounds}
          tearable={tearable && !torn}
        >
          {children}
        </StickerPiece>
      ))}
    </div>
  );
}

function Demo() {
  const bounds = useRef3(null);
  return (
    <section
      ref={bounds}
      className="grid place-items-center w-[min(92vw,460px)] h-[220px] overflow-hidden"
    >
      <PeelableSticker
        boundsRef={bounds}
        label="Peel Orbit sticker"
        back={
          <span className="block rounded-2xl bg-indigo-100 p-6">
            Orbit Studio
          </span>
        }
      >
        <span className="grid place-items-center rounded-2xl border-4 border-white bg-indigo-600 px-6 py-3 text-white shadow-lg">
          <span className="text-5xl">✺</span>
          <b className="text-xl tracking-widest">ORBIT</b>
        </span>
      </PeelableSticker>
    </section>
  );
}
export { Demo as default };
