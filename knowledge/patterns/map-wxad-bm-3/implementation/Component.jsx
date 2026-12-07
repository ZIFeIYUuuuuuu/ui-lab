import React, { useEffect, useRef, useState } from "react";
import { Wheel } from "spin-wheel";
const labels = ["封面", "扉页", "正文", "插图", "索引", "封底"];
export default function DampingWheel({ confounded = false }) {
  const host = useRef(null),
    api = useRef(null),
    started = useRef(null);
  const [drag, setDrag] = useState(180),
    [reading, report] = useState("等待转动");
  useEffect(() => {
    const wheel = new Wheel(host.current, {
      items: labels.map((label) => ({ label })),
      itemBackgroundColors: ["#e3efdf", "#accdb4"],
      itemLabelColors: ["#203f35"],
      borderWidth: 1,
      lineWidth: 1,
      radius: 0.92,
      rotationResistance: -180,
      rotationSpeedMax: 200,
      isInteractive: true,
      onSpin: (e) => {
        started.current = performance.now();
        report("旋转中 · " + e.method);
      },
      onRest: (e) => {
        if (started.current !== null)
          report(
            "停稳 · " +
              labels[e.currentIndex] +
              " · " +
              wheel.rotation.toFixed(1) +
              "° · " +
              Math.round(performance.now() - started.current) +
              " ms",
          );
      },
    });
    api.current = wheel;
    return () => {
      wheel.remove();
      api.current = null;
    };
  }, []);
  useEffect(() => {
    api.current.rotationResistance = -drag;
    api.current.rotationSpeedMax = confounded ? drag : 200;
  }, [drag, confounded]);
  return (
    <section className="fn-lab">
      <div
        ref={host}
        aria-label="拖动印刷工序轮盘"
        style={{ height: 226, width: "min(100%,226px)", position: "relative" }}
      />
      <label>
        旋转阻力 {drag} °/s²
        <input
          type="range"
          min="120"
          max="480"
          step="30"
          value={drag}
          onChange={(e) => setDrag(+e.target.value)}
        />
      </label>
      <button onClick={() => api.current.spin(confounded ? drag : 200)}>
        以同一初速启动
      </button>
      <output>{reading}</output>
    </section>
  );
}
