import React from "react";
import { useState, useEffect } from "react";
import { Play, Pause } from "lucide-react";
export default function StoriesReel() {
  const [elapsed, setElapsed] = useState(0),
    [paused, pause] = useState(false);
  useEffect(() => {
    if (paused) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now(),
        delta = now - last;
      last = now;
      setElapsed((t) => (t + delta) % 18000);
    }, 60);
    return () => clearInterval(timer);
  }, [paused]);
  const index = Math.floor(elapsed / 6000);
  return (
    <section
      className="relative h-52 w-[min(340px,90vw)] overflow-hidden rounded-2xl bg-blue-50 shadow-md"
      style={{
        background: [
          "radial-gradient(circle at 75% 85%,#1260bc 0 30%,#bed9fc 30.5% 49%,#ecf4ff 49.5%)",
          "repeating-linear-gradient(45deg,#c4ddff 0 38px,#edf5ff 39px 76px)",
          "radial-gradient(ellipse at 20% 100%,#96bff4 0 40%,#e4f0ff 41% 60%,#b9d8ff 61%)",
        ][index],
      }}
    >
      <div className="absolute inset-x-4 top-3 flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 overflow-hidden rounded-full bg-blue-950/15"
          >
            <div
              className="h-full bg-blue-700"
              style={{
                width:
                  (i < index ? 100 : i === index ? (elapsed % 6000) / 60 : 0) +
                  "%",
              }}
            />
          </div>
        ))}
      </div>
      <h2 className="absolute bottom-5 left-5 text-xl font-semibold text-blue-950">
        {["圆的轨迹", "斜向节奏", "海岸轮廓"][index]}
      </h2>
      {[-1, 1].map((dir) => (
        <button
          key={dir}
          aria-label={dir < 0 ? "上一页" : "下一页"}
          className={
            "absolute inset-y-0 w-1/2 " + (dir < 0 ? "left-0" : "right-0")
          }
          onClick={() => setElapsed(((index + dir + 3) % 3) * 6000)}
        />
      ))}
      <button
        className="absolute right-4 top-7 rounded-full bg-white/90 p-2"
        aria-label={paused ? "继续" : "暂停"}
        onClick={() => pause(!paused)}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </section>
  );
}
