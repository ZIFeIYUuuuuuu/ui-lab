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
"use client";
import React, { useImperativeHandle, useLayoutEffect, useRef } from "react";
import { cn } from "../../_shared/cn.js";
export const PulsatingButton = React.forwardRef(
  (
    {
      className,
      children,
      pulseColor,
      duration = "1.5s",
      distance = "8px",
      variant = "pulse",
      ...props
    },
    ref,
  ) => {
    const innerRef = useRef(null);
    useImperativeHandle(ref, () => innerRef.current);
    useLayoutEffect(() => {
      const button = innerRef.current;
      if (!button) return;
      if (pulseColor) {
        button.style.removeProperty("--bg");
        return;
      }
      let animationFrameId = 0;
      let currentBg = "";
      const updateBg = () => {
        animationFrameId = 0;
        const nextBg = getComputedStyle(button).backgroundColor;
        if (nextBg === currentBg) return;
        currentBg = nextBg;
        button.style.setProperty("--bg", nextBg);
      };
      const scheduleBgUpdate = () => {
        if (animationFrameId) return;
        animationFrameId = window.requestAnimationFrame(updateBg);
      };
      updateBg();
      const themeObserver = new MutationObserver(scheduleBgUpdate);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
      const buttonObserver = new MutationObserver(scheduleBgUpdate);
      buttonObserver.observe(button, {
        attributes: true,
      });
      const syncEvents = ["blur", "focus", "pointerenter", "pointerleave"];
      for (const eventName of syncEvents) {
        button.addEventListener(eventName, scheduleBgUpdate);
      }
      return () => {
        if (animationFrameId) {
          window.cancelAnimationFrame(animationFrameId);
        }
        themeObserver.disconnect();
        buttonObserver.disconnect();
        for (const eventName of syncEvents) {
          button.removeEventListener(eventName, scheduleBgUpdate);
        }
      };
    }, [pulseColor]);
    return (
      <button
        ref={innerRef}
        className={cn(
          "bg-blue-600 text-white relative flex cursor-pointer items-center justify-center rounded-lg px-4 py-2 text-center",
          className,
        )}
        style={{
          ...(pulseColor && { "--pulse-color": pulseColor }),
          "--duration": duration,
          "--distance": distance,
        }}
        {...props}
      >
        <span className="relative z-10">{children}</span>
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 rounded-[inherit] bg-inherit",
            variant === "pulse" ? "animate-pulse" : "animate-pulse-ripple",
          )}
        />
      </button>
    );
  },
);
PulsatingButton.displayName = "PulsatingButton";
export default function Demo() {
  const [n, set] = React.useState(0);
  return (
    <>
      <PulsatingButton
        pulseColor="#87b8ff"
        className="bg-[#1a73e8] text-white px-7 py-3"
        onClick={() => set(n + 1)}
      >
        {n ? "\u6536\u5230 \xB7 " + n : "\u53D1\u9001\u8109\u51B2"}
      </PulsatingButton>
      <style>{`@keyframes muPulse{0%{box-shadow:0 0 0 0 var(--pulse-color)}100%{box-shadow:0 0 0 14px transparent}}.animate-pulse{animation:muPulse 1.5s ease-out infinite}`}</style>
    </>
  );
}
