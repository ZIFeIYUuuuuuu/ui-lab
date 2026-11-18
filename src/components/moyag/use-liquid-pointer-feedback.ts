"use client";

import { useEffect } from "react";

const INTERACTIVE_SELECTOR = [
  "button:not(:disabled)",
  '[role="button"]:not([aria-disabled="true"])',
].join(",");

/**
 * 为可点击控件提供指针位置感知反馈，不改变任何点击契约。
 * 触屏不启用悬停；键盘继续使用 focus-visible；降级动画由 CSS 处理。
 */
export function useLiquidPointerFeedback() {
  useEffect(() => {
    let active: HTMLElement | null = null;
    let frame = 0;
    let pending: { target: EventTarget | null; clientX: number; clientY: number; pointerType: string } | null = null;

    const clearActive = () => {
      active?.removeAttribute("data-liquid-hovered");
      active = null;
    };

    const paint = () => {
      frame = 0;
      const event = pending;
      pending = null;
      if (!event || event.pointerType === "touch" || !(event.target instanceof Element)) {
        clearActive();
        return;
      }

      const next = event.target.closest<HTMLElement>(INTERACTIVE_SELECTOR);
      if (!next?.closest(".app-shell") || next.classList.contains("apple-nav-logo")) {
        clearActive();
        return;
      }

      if (active !== next) {
        clearActive();
        active = next;
        active.setAttribute("data-liquid-hovered", "true");
      }

      const rect = next.getBoundingClientRect();
      next.style.setProperty("--liquid-pointer-x", `${event.clientX - rect.left}px`);
      next.style.setProperty("--liquid-pointer-y", `${event.clientY - rect.top}px`);
    };

    const onPointerMove = (event: PointerEvent) => {
      pending = {
        target: event.target,
        clientX: event.clientX,
        clientY: event.clientY,
        pointerType: event.pointerType,
      };
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    const onPointerLeave = () => {
      pending = null;
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      clearActive();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerLeave);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      if (frame) window.cancelAnimationFrame(frame);
      clearActive();
    };
  }, []);
}
