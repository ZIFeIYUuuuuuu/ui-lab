/*
MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, Maximize2, Minimize2, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

function drawSea(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 540);
  [
    [0, "#354582"],
    [0.34, "#e88e96"],
    [0.56, "#ffcb86"],
    [0.57, "#e47c74"],
    [0.77, "#624577"],
    [1, "#101934"],
  ].forEach(([y, c]) => sky.addColorStop(y, c));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 960, 540);
  const sunlight = ctx.createRadialGradient(700, 225, 45, 700, 225, 266);
  sunlight.addColorStop(0, "#ffe195");
  sunlight.addColorStop(1, "#ff997000");
  ctx.fillStyle = sunlight;
  ctx.fillRect(0, 0, 960, 303);
  ctx.fillStyle = "#fff8cd";
  ctx.beginPath();
  ctx.arc(700, 223, 54, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ["#82547a70", "#513e6890", "#272550"][i];
    ctx.beginPath();
    ctx.moveTo(0, 307);
    for (let x = 0; x <= 960; x += 3) {
      const y =
        300 -
        (1 - Math.exp(-((x - 680) ** 2) / 73000)) *
          (120 -
            i * 36 +
            Math.sin(x / 57 + i * 4) * 30 +
            Math.sin(x / 17) * 7 +
            Math.cos(x / 4) * 2);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(960, 307);
    ctx.fill();
  }
  // Project short glints across the sea, widening them towards the viewer.
  for (let i = 1; i < 115; i++) {
    const d = i / 115,
      y = 306 + 234 * d * d;
    for (let j = 0; j < 38; j++) {
      const wave = t * 1.6 + i * 0.7 + j;
      const x = ((i * 127.74 + j * 93.5) % 1040) - 40 + Math.sin(wave) * 18 * d;
      const hot = Math.abs(x - 700) < (25 + 117 * d) * (1 + Math.cos(wave));
      ctx.fillStyle = hot
        ? Math.cos(wave * 2) > 0.4
          ? "#ffeb9dcc"
          : "#ffb17080"
        : Math.sin(wave) > 0.4
          ? "#ffd2d133"
          : "#19204e49";
      ctx.fillRect(x, y, (0.16 + d) * (16 + 14 * Math.sin(i * j + t)), 1 + d * 3);
    }
  }
  ctx.save();
  ctx.translate(990 - ((790 + 19 * t) % 1060), 378 + Math.sin(t * 2) * 2.3);
  ctx.rotate(0.03 * Math.sin(t * 2));
  ctx.fillStyle = "#171d37";
  ctx.beginPath();
  ctx.moveTo(-48, 0);
  ctx.lineTo(39, 0);
  ctx.lineTo(30, 10);
  ctx.lineTo(-37, 10);
  ctx.fill();
  ctx.fillRect(3, -112, 2, 112);
  ctx.fillStyle = "#ffe4c6";
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.quadraticCurveTo(-14, -57, -55, -9);
  ctx.lineTo(0, -5);
  ctx.fill();
  ctx.fillStyle = "#e79c7f";
  ctx.beginPath();
  ctx.moveTo(9, -87);
  ctx.lineTo(41, -8);
  ctx.lineTo(9, -5);
  ctx.fill();
  ctx.restore();
}
function SeaFilm({ state }) {
  const ref = useRef(null),
    elapsed = useRef(0);
  const cover = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    if (state === "poster") {
      elapsed.current = 0;
      if (!cover.current) {
        drawSea(ctx, 0);
        cover.current = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
      } else ctx.putImageData(cover.current, 0, 0);
      return;
    }
    if (state !== "playing") return;
    let frame, last;
    function draw(now) {
      if (last !== undefined) elapsed.current += Math.min(64, now - last) / 1000;
      last = now;
      drawSea(ctx, elapsed.current);
      frame = requestAnimationFrame(draw);
    }
    draw(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [state]);
  return (
    <canvas
      ref={ref}
      width={960}
      height={540}
      className="size-full"
      aria-label="夕阳下的帆船与海浪"
    />
  );
}
const control =
  "grid size-9 cursor-pointer place-items-center rounded-full border border-white/50 bg-black/50 text-white backdrop-blur-sm hover:bg-black/60";
export default function Index() {
  const [state, setState] = useState("poster");
  const [expanded, setExpanded] = useState(false);
  const reduce = useReducedMotion();
  const poster = state === "poster",
    buffering = state === "buffering",
    playing = state === "playing";
  useEffect(() => {
    if (!buffering) return;
    const timer = setTimeout(() => setState("playing"), reduce ? 0 : 900);
    return () => clearTimeout(timer);
  }, [buffering, reduce]);
  useEffect(() => {
    if (!expanded) return;
    function key(e) {
      if (e.key === "Escape") setExpanded(false);
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [expanded]);
  return (
    <>
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={() => setExpanded(false)}
          />
        )}
      </AnimatePresence>
      <motion.section
        layout={!reduce}
        className="relative z-50 aspect-video w-full overflow-hidden rounded-xl bg-black text-white shadow-xl"
        style={{
          maxWidth: expanded
            ? "min(94vw,calc((100dvh - 2rem) * 16 / 9),1200px)"
            : "min(84vw,139vh,566px)",
        }}
        transition={{ duration: reduce ? 0 : 0.32 }}
      >
        <SeaFilm state={state} />
        <AnimatePresence initial={false}>
          {(poster || buffering) && (
            <motion.div
              key="cover"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/25"
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.42 }}
            >
              <button
                type="button"
                aria-label={poster ? "播放" : "缓冲中"}
                aria-disabled={buffering}
                onClick={() => poster && setState("buffering")}
                className="relative grid cursor-pointer place-items-center rounded-full border border-white/50 bg-white/90 text-[#1a73e8] backdrop-blur-sm hover:bg-white"
                style={{ width: "clamp(52px,12vw,76px)", height: "clamp(52px,12vw,76px)" }}
              >
                {poster ? (
                  <Play size={26} fill="currentColor" className="ml-1" />
                ) : (
                  <>
                    <motion.span
                      className="absolute inset-0 rounded-full border-2 border-white"
                      animate={{ scale: [1, 1.65], opacity: [1, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    />
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        className="absolute size-1.5 rounded-full bg-current"
                        key={i}
                        animate={{ x: (i - 1) * 10, opacity: [0.25, 1, 0.25] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                      />
                    ))}
                  </>
                )}
              </button>
              <h3
                className="text-sm font-medium drop-shadow-md"
                style={{ letterSpacing: ".18em" }}
                role="status"
              >
                {poster ? "暮色航行" : "缓冲中"}
              </h3>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          type="button"
          className={control + " absolute right-3 top-3"}
          aria-label={expanded ? "缩小" : "放大"}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setExpanded(!expanded)}
        >
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={
              reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 20 }
            }
          >
            {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </motion.span>
        </motion.button>
        {!poster && (
          <div className="absolute bottom-3 left-3 flex gap-2">
            {!buffering && (
              <button
                type="button"
                className={control}
                aria-label={playing ? "暂停" : "继续"}
                onClick={() => setState(playing ? "paused" : "playing")}
              >
                {playing ? (
                  <Pause size={16} fill="currentColor" />
                ) : (
                  <Play size={16} fill="currentColor" />
                )}
              </button>
            )}
            <button
              type="button"
              className={control}
              aria-label="返回封面"
              title="返回封面"
              onClick={() => setState("poster")}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        )}
      </motion.section>
    </>
  );
}
