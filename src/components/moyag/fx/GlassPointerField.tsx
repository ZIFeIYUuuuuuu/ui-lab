"use client";

import { useEffect } from "react";

/**
 * 指针光学层(2026-08-26 车H · iOS 26 液态玻璃):给玻璃按钮「活性」。
 * 单个 document pointermove + rAF 节流,向每颗玻璃按钮写三个 CSS 变量:
 *   --p        = 接近度 0-1(指针到元素最近点距离 ≤ 感应半径 → 连续渐强 = 「靠近的涟漪呼吸」)
 *   --mx/--my  = 指针相对元素位置(%),高光与 hover 环生长原点随之流动
 * globals.css 只声明关系(rgba 的 calc 数值位吃 --p),本组件按帧填值;缺省 0 = 静态玻璃。
 * prefers-reduced-motion / 无 PointerEvent 时整层不挂(CSS var 恒缺省 = 天然回退)。挂 layout 一处。
 */
const SELECTOR = ".glass-pill, .glass-outline, .glass-pill-primary, .glass-chip";
const REACH = 160; // 感应半径 px
const MAX = 40; // 每帧最多驱动 N 颗(视口内最近的);其余归零,防按钮极多时逐帧成本失控

export function GlassPointerField() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (!("PointerEvent" in window)) return;

    let els: HTMLElement[] = [];
    let ptr: { x: number; y: number } | null = null;
    let raf = 0;
    let dirty = true;

    const refresh = () => {
      els = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
      dirty = false;
    };

    const tick = () => {
      raf = 0;
      if (!ptr) return;
      if (dirty) refresh();
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const cand: Array<{ el: HTMLElement; r: DOMRect; d: number }> = [];
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) {
          el.style.setProperty("--p", "0");
          if (el.classList.contains("glass-near")) el.classList.remove("glass-near");
          continue;
        }
        const nx = Math.max(r.left, Math.min(ptr.x, r.right));
        const ny = Math.max(r.top, Math.min(ptr.y, r.bottom));
        cand.push({ el, r, d: Math.hypot(ptr.x - nx, ptr.y - ny) });
      }
      cand.sort((a, b) => a.d - b.d);
      for (let i = 0; i < cand.length; i++) {
        const { el, r, d } = cand[i];
        if (el.matches(":disabled, [aria-disabled='true']")) {
          el.style.setProperty("--p", "0");
          if (el.classList.contains("glass-near")) el.classList.remove("glass-near");
          continue;
        }
        if (i >= MAX) {
          el.style.setProperty("--p", "0");
          if (el.classList.contains("glass-near")) el.classList.remove("glass-near");
          continue;
        }
        const p = Math.max(0, 1 - d / REACH);
        el.style.setProperty("--p", p.toFixed(3));
        // 靠近水波纹:双阈值防抖(p>0.38 挂、p<0.26 摘),仅状态翻转时写 class
        const near = el.classList.contains("glass-near");
        if (!near && p > 0.38 && !el.dataset.rippled) { el.dataset.rippled = "1"; el.classList.add("glass-near"); }
        else if (near && p < 0.26) el.classList.remove("glass-near");
        if (p > 0) {
          const mx = ((ptr.x - r.left) / Math.max(1, r.width)) * 100;
          const my = ((ptr.y - r.top) / Math.max(1, r.height)) * 100;
          el.style.setProperty("--mx", `${Math.max(-40, Math.min(140, mx)).toFixed(1)}%`);
          el.style.setProperty("--my", `${Math.max(-80, Math.min(180, my)).toFixed(1)}%`);
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      ptr = { x: e.clientX, y: e.clientY };
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      ptr = null;
      for (const el of els) {
        el.style.setProperty("--p", "0");
        el.classList.remove("glass-near");
      }
    };
    const mo = new MutationObserver(() => {
      dirty = true;
    });

    refresh();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      mo.disconnect();
      if (raf) cancelAnimationFrame(raf);
      for (const el of els) el.classList.remove("glass-near");
    };
  }, []);

  return null;
}
