import React, { useState, useRef, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./styles.css";

export default function FrameTrace({ avoid = false }) {
  const [rows, set] = useState([]),
    [running, mark] = useState(false);
  const el = useRef(null),
    raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  function run() {
    const samples = [];
    let last = performance.now(),
      start = last;
    mark(true);
    function frame(now) {
      samples.push({
        t: Math.round(now - start),
        ms: +(now - last).toFixed(1),
      });
      last = now;
      const x = 50 * Math.sin((now - start) / 160);
      if (avoid) {
        el.current.style.marginLeft = x + "px";
        el.current.getBoundingClientRect();
      } else el.current.style.transform = "translateX(" + x + "px)";
      if (now - start < 1000) raf.current = requestAnimationFrame(frame);
      else {
        set(samples);
        mark(false);
      }
    }
    raf.current = requestAnimationFrame(frame);
  }
  return (
    <section className="fn-lab">
      <button disabled={running} onClick={run}>
        记录一秒帧间隔
      </button>
      <div
        ref={el}
        style={{ marginInlineStart: 50, width: 48, background: "#bed7c0" }}
      >
        排印
      </div>
      <ResponsiveContainer width="100%" height={125}>
        <LineChart data={rows}>
          <XAxis dataKey="t" />
          <YAxis />
          <Tooltip />
          <Line
            dataKey="ms"
            stroke="#28603c"
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
      <output>
        {rows.length} 帧 · {running ? "记录中" : "毫秒"}
      </output>
    </section>
  );
}
