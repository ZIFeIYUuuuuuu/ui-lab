import React from "react";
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
// adapt:@repo/smoothui-utils
import clsx from "clsx";
import { twMerge } from "tailwind-merge";
var cn = (...args) => twMerge(clsx(args));

// SmoothUI/video-ambient/index.tsx
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
var DEFAULT_INTENSITY = 0.9;
var DEFAULT_BLUR_PX = 34;
var DEFAULT_SAMPLE_RATE_FPS = 12;
var DEFAULT_SCALE = 1.3;
var DEFAULT_SATURATION = 1.9;
var DEFAULT_GAIN = 1.7;
var GLOW_BRIGHTNESS = 1.12;
var BLOOM_BRIGHTNESS = 1.2;
var DEFAULT_ROUNDED_PX = 20;
var SAMPLE_WIDTH = 24;
var SAMPLE_HEIGHT = 14;
var BLOOM_SCALE_FACTOR = 1.55;
var BLOOM_BLUR_FACTOR = 1.9;
var BLOOM_SATURATION_FACTOR = 1.2;
var BLOOM_OPACITY_FACTOR = 0.6;
var MS_PER_SECOND = 1e3;
var MIN_SAMPLE_RATE = 1;
var MAX_SAMPLE_RATE = 60;
var GLOW_FADE_MS = 400;
var STATIC_GRADIENT_OPACITY_FACTOR = 0.55;
var HAVE_CURRENT_DATA = 2;
var VideoAmbient = ({
  alt,
  autoPlay = true,
  blur = DEFAULT_BLUR_PX,
  className,
  controls = false,
  gain = DEFAULT_GAIN,
  glow = true,
  intensity = DEFAULT_INTENSITY,
  loop = true,
  muted = true,
  poster,
  rounded = DEFAULT_ROUNDED_PX,
  sampleRate = DEFAULT_SAMPLE_RATE_FPS,
  saturation = DEFAULT_SATURATION,
  scale = DEFAULT_SCALE,
  src,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const innerCanvasRef = useRef(null);
  const bloomCanvasRef = useRef(null);
  const hasFrameRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOnScreen, setIsOnScreen] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const effectiveAutoPlay = autoPlay && !shouldReduceMotion;
  const showSampledGlow = glow && hasFrame && !isBlocked;
  const showFallbackGlow = glow && !showSampledGlow;
  const sampleFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < HAVE_CURRENT_DATA) {
      return;
    }
    const extraGain = Math.max(0, gain - 1);
    const canvases = [innerCanvasRef.current, bloomCanvasRef.current];
    for (const canvas of canvases) {
      const ctx = canvas?.getContext("2d");
      if (!(canvas && ctx)) {
        continue;
      }
      try {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        if (extraGain > 0) {
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = extraGain;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = 1;
        }
      } catch {
        setIsBlocked(true);
        return;
      }
    }
    if (!hasFrameRef.current) {
      hasFrameRef.current = true;
      setHasFrame(true);
    }
  }, [gain]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    const sync = () => setIsPlaying(!(video.paused || video.ended));
    sync();
    const events = ["play", "playing", "pause", "ended", "loadeddata"];
    for (const event of events) {
      video.addEventListener(event, sync);
    }
    return () => {
      for (const event of events) {
        video.removeEventListener(event, sync);
      }
    };
  }, []);
  useEffect(() => {
    const video = videoRef.current;
    if (!(video && effectiveAutoPlay)) {
      return;
    }
    const attempt = () => {
      video.play().catch(() => {});
    };
    if (video.readyState >= HAVE_CURRENT_DATA) {
      attempt();
      return;
    }
    video.addEventListener("loadeddata", attempt, { once: true });
    return () => video.removeEventListener("loadeddata", attempt);
  }, [effectiveAutoPlay]);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) =>
      setIsOnScreen(entry.isIntersecting),
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const handleVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);
  useEffect(() => {
    if (!(glow && shouldReduceMotion)) {
      return;
    }
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (video.readyState >= HAVE_CURRENT_DATA) {
      sampleFrame();
      return;
    }
    video.addEventListener("loadeddata", sampleFrame, { once: true });
    return () => video.removeEventListener("loadeddata", sampleFrame);
  }, [glow, sampleFrame, shouldReduceMotion]);
  useEffect(() => {
    const isWorthSampling =
      glow &&
      !(isBlocked || shouldReduceMotion) &&
      isPlaying &&
      isOnScreen &&
      isTabVisible;
    if (!isWorthSampling) {
      return;
    }
    const minDelta =
      MS_PER_SECOND /
      Math.min(MAX_SAMPLE_RATE, Math.max(MIN_SAMPLE_RATE, sampleRate));
    let frameId = 0;
    let lastSampleAt = 0;
    const tick = (now) => {
      frameId = requestAnimationFrame(tick);
      if (now - lastSampleAt < minDelta) {
        return;
      }
      lastSampleAt = now;
      sampleFrame();
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [
    glow,
    isBlocked,
    isOnScreen,
    isPlaying,
    isTabVisible,
    sampleFrame,
    sampleRate,
    shouldReduceMotion,
  ]);
  const glowTransition = `opacity ${GLOW_FADE_MS}ms cubic-bezier(0.23, 1, 0.32, 1)`;
  return (
    <div className={cn("relative isolate", className)} ref={containerRef}>
      {glow ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          {/* Outer bloom: bigger, softer, more saturated. */}
          <canvas
            className="absolute inset-0 size-full"
            height={SAMPLE_HEIGHT}
            ref={bloomCanvasRef}
            style={{
              filter: `blur(${blur * BLOOM_BLUR_FACTOR}px) saturate(${saturation * BLOOM_SATURATION_FACTOR}) brightness(${BLOOM_BRIGHTNESS})`,
              opacity: showSampledGlow ? intensity * BLOOM_OPACITY_FACTOR : 0,
              transform: `scale(${scale * BLOOM_SCALE_FACTOR})`,
              transition: glowTransition,
            }}
            width={SAMPLE_WIDTH}
          />
          {/* Inner glow: hugs the player, carries the colour. */}
          <canvas
            className="absolute inset-0 size-full"
            height={SAMPLE_HEIGHT}
            ref={innerCanvasRef}
            style={{
              filter: `blur(${blur}px) saturate(${saturation}) brightness(${GLOW_BRIGHTNESS})`,
              opacity: showSampledGlow ? intensity : 0,
              transform: `scale(${scale})`,
              transition: glowTransition,
            }}
            width={SAMPLE_WIDTH}
          />
        </div>
      ) : null}

      {/* Stays mounted so the first sampled frame crossfades in rather than cutting. */}
      {glow ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            opacity: showFallbackGlow ? 1 : 0,
            transition: glowTransition,
          }}
        >
          {poster ? (
            <img
              alt=""
              className="absolute inset-0 size-full object-cover"
              src={poster}
              style={{
                filter: `blur(${blur}px) saturate(${saturation})`,
                opacity: intensity * STATIC_GRADIENT_OPACITY_FACTOR,
                transform: `scale(${scale})`,
              }}
            />
          ) : (
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, var(--color-brand, currentColor) 0%, transparent 70%)",
                filter: `blur(${blur}px)`,
                opacity: intensity * STATIC_GRADIENT_OPACITY_FACTOR,
                transform: `scale(${scale})`,
              }}
            />
          )}
        </div>
      ) : null}

      <video
        aria-label={alt}
        autoPlay={effectiveAutoPlay}
        className="relative z-10 block size-full object-cover"
        controls={controls}
        loop={loop}
        muted={muted}
        playsInline
        poster={poster}
        ref={videoRef}
        src={src}
        style={{ borderRadius: rounded }}
      />
    </div>
  );
};
var Video_ambient_default = VideoAmbient;

// Interactive preview
import { useState as useState2 } from "react";
function Demo() {
  const [glow, setGlow] = useState2(true);
  return (
    <section style={{ width: "min(60vw,95vh,420px)", textAlign: "center" }}>
      <Video_ambient_default
        alt="液态玻璃动效"
        src="/workbench-media/terms/technique--map-wxad-svg-liquid-glass-5.mp4"
        glow={glow}
      />
      <button onClick={() => setGlow(!glow)} aria-pressed={glow}>
        环境光 {glow ? "\u5F00" : "\u5173"}
      </button>
    </section>
  );
}
export { Demo as default };
