"use client";
import { useEffect, useRef } from "react";

// 点阵思考球(thinking-orbs ribbon 模式的圆润化调参版,dark 专用)。
// 逐点算法与 orbs.jakubantalik.com 的 bundle 数值一致(经逐点 diff=0 验证),
// 仅波形参数按产品钦点调柔:低频大波浪保球形覆盖、高频毛刺削掉、加缓旋。
// 两档配置对应官方 64/20 尺寸档的 count/size 缩放管线结果;display 尺寸任意。

type Opts = {
  lanes: number; segs: number; ghostN: number;
  rBase: number; rDepth: number; rsPow: number; rMin: number;
  spin: number; bandMul: number;
  wobA1: number; wobA2: number; wobF1: number; wobF2: number;
};
const TUNE = { spin: 0.35, wobA1: 0.2, wobA2: 0.02, wobF1: 1.2, wobF2: 1.1 };
const CFG = {
  64: { speed: 2.34, opts: { lanes: 3, segs: 66, ghostN: 38, rBase: 0.935, rDepth: 1.445, rsPow: 0.6, rMin: 0.3, bandMul: 4.5, ...TUNE } as Opts },
  20: { speed: 3.12, opts: { lanes: 2, segs: 30, ghostN: 8, rBase: 1.1803, rDepth: 1.8241, rsPow: 0.6, rMin: 0.3, bandMul: 5.7, ...TUNE } as Opts },
};

function dots(size: number, t: number, o: Opts) {
  const cx = size / 2, R0 = size / 2 * 0.78;
  const ds = (size / 300) ** o.rsPow;
  // 投影:先绕 Y 缓旋,再向观察者倾斜
  const yaw0 = t * 0.1 * o.spin, sp = Math.sin(0.3), cp = Math.cos(0.3);
  const sy0 = Math.sin(yaw0), cy0 = Math.cos(yaw0);
  const proj = (x: number, y: number, z: number) => {
    const x1 = x * cy0 + z * sy0, z1 = -x * sy0 + z * cy0;
    return [cx + x1, cx - (y * cp - z1 * sp), y * sp + z1 * cp] as const;
  };
  const pts: { x: number; y: number; z: number; r: number; white: number; a: number }[] = [];
  const ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < o.ghostN; i++) {
    const gy = 1 - 2 * (i + 0.5) / o.ghostN, gr = Math.sqrt(1 - gy * gy), th = i * ga;
    const [x, y, z] = proj(gr * Math.cos(th) * R0, gy * R0, gr * Math.sin(th) * R0);
    pts.push({ x, y, z, r: Math.max(o.rMin, 0.8 * ds), white: 0.78, a: 0.1 + 0.22 * ((z / R0 + 1) / 2) });
  }
  const yaw = t * 0.24 * o.spin, tilt = 0.55 + 0.3 * Math.sin(t * 0.18) * o.spin;
  const ux = Math.cos(yaw), uz = Math.sin(yaw);
  const vx = -uz * Math.sin(tilt), vy = Math.cos(tilt), vz = ux * Math.sin(tilt);
  const nx = -uz * vy, ny = uz * vx - ux * vz, nz = ux * vy;
  const bands = Math.max(1, Math.round(o.lanes * o.bandMul));
  for (let b = 0; b < bands; b++) {
    const offset = (b - (bands - 1) / 2) * 0.075;
    const edge = Math.abs(b - (bands - 1) / 2) / Math.max(1, (bands - 1) / 2);
    for (let s = 0; s < o.segs; s++) {
      const th = s / o.segs * 2 * Math.PI;
      const off = offset + o.wobA1 * Math.sin(th * 3 - t * o.wobF1 + b * 0.22) + o.wobA2 * Math.sin(th * 5 + t * o.wobF2);
      const X = ux * Math.cos(th) + vx * Math.sin(th) + nx * off;
      const Y = vy * Math.sin(th) + ny * off;
      const Z = uz * Math.cos(th) + vz * Math.sin(th) + nz * off;
      const len = Math.sqrt(X * X + Y * Y + Z * Z) / R0;
      const [x, y, z] = proj(X / len, Y / len, Z / len);
      const depth = (z / R0 + 1) / 2;
      pts.push({
        x, y, z,
        r: Math.max(o.rMin, (o.rBase + o.rDepth * depth) * (1 - 0.25 * edge) * ds),
        white: Math.min(1, Math.max(0, 0.52 - 0.44 * depth + 0.18 * edge)),
        a: 0.4 + 0.6 * depth,
      });
    }
  }
  return pts.sort((a, b2) => a.z - b2.z);
}

/** size = 显示像素;>=40 用 64 档配置,否则 20 档。dark 底白点。 */
export function ThinkingOrb({ size = 20, className }: { size?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const logical = size >= 40 ? 64 : 20;
    const { speed, opts } = CFG[logical];
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(logical * dpr);
    canvas.height = Math.round(logical * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const frame = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, logical, logical);
      for (const d of dots(logical, t, opts)) {
        const v = Math.round((1 - d.white) * 255);
        ctx.fillStyle = `rgba(${v},${v},${v},${d.a})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame(0.6);
      return;
    }
    let raf = 0, visible = true;
    const tick = () => {
      if (visible && document.visibilityState !== "hidden") frame(performance.now() / 1000 * speed);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [size]);
  return <canvas ref={ref} aria-hidden className={className} style={{ width: size, height: size, display: "block" }} />;
}

/** 胶囊等待指示:sm=行内 chip(h-9/球20/12px),lg=台面主视觉(h-[74px]/球56/18px)。 */
export function ThinkingPill({ label = "Thinking…", size = "sm", className = "" }: { label?: string; size?: "sm" | "lg"; className?: string }) {
  const lg = size === "lg";
  return (
    <div
      className={`inline-flex w-fit cursor-default items-center ${
        lg ? "h-[74px] gap-3 pl-[9px] pr-8 text-lg leading-6" : "h-9 gap-2 pl-2 pr-3.5 text-xs leading-[14px]"
      } ${className}`}
    >
      <ThinkingOrb size={lg ? 56 : 20} />
      <span className="t-shimmer" data-text={label}>{label}</span>
    </div>
  );
}
