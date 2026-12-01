import React, { useState, useRef, useEffect } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const list = useRef(null),
    gesture = useRef(),
    raf = useRef(0),
    [fps, setFps] = useState(60),
    [stats, setStats] = useState("等待拖动");
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  function start(e) {
    cancelAnimationFrame(raf.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = { y: e.clientY, t: performance.now(), speed: 0 };
  }
  function move(e) {
    const g = gesture.current;
    if (!g) return;
    const now = performance.now(),
      dy = g.y - e.clientY;
    list.current.scrollTop += dy;
    g.speed = dy / Math.max(1, now - g.t);
    g.y = e.clientY;
    g.t = now;
  }
  function release() {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    let speed = Math.max(-3, Math.min(3, g.speed)),
      last = performance.now(),
      max = 0,
      frames = 0;
    const begin = list.current.scrollTop;
    function frame(now) {
      const dt = now - last;
      if (dt + 1 < 1000 / fps) {
        raf.current = requestAnimationFrame(frame);
        return;
      }
      last = now;
      max = Math.max(max, dt);
      frames++;
      const step = avoid ? 16.67 : dt,
        before = list.current.scrollTop;
      list.current.scrollTop += speed * 250 * (1 - Math.exp(-step / 250));
      speed *= Math.exp(-step / 250);
      if (Math.abs(speed) > 0.018 && before !== list.current.scrollTop)
        raf.current = requestAnimationFrame(frame);
      else
        setStats(
          frames +
            " 次更新 · 最大间隔 " +
            max.toFixed(1) +
            "ms · 惯性位移 " +
            Math.round(list.current.scrollTop - begin) +
            "px",
        );
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      setStats("减弱动态 · 已停止");
    else raf.current = requestAnimationFrame(frame);
  }
  return (
    <section className="fn-lab" aria-label="降低更新频率，再拖动长列表">
      <label>
        目标更新率{" "}
        <select value={fps} onChange={(e) => setFps(+e.target.value)}>
          <option value="60">60 Hz</option>
          <option value="15">15 Hz</option>
        </select>
      </label>
      <div
        ref={list}
        tabIndex={0}
        aria-label="拖动档案列表"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={() => {
          gesture.current = null;
          cancelAnimationFrame(raf.current);
        }}
        onWheel={() => cancelAnimationFrame(raf.current)}
        style={{
          height: 150,
          overflow: "auto",
          touchAction: "none",
          userSelect: "none",
        }}
      >
        {Array.from({ length: 160 }, (_, i) => (
          <div key={i}>校样 {i + 1} · 印刷档案</div>
        ))}
      </div>
      <output>{stats}</output>
    </section>
  );
}
