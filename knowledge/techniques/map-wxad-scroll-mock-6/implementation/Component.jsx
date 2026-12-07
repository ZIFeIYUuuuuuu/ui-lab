import React, { useRef, useState, useEffect } from "react";
import ScrollContainer from "react-indiana-drag-scroll";
import rules from "virtual:fieldnotes-catalog";
export default function InertiaDocumentIndex({
  avoid = false,
  linear = false,
  broken = false,
}) {
  const list = useRef(null),
    frame = useRef(0),
    [hz, rate] = useState(60),
    [reading, report] = useState("拖动索引以采样");
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function record() {
    cancelAnimationFrame(frame.current);
    const released = list.current.scrollTop,
      start = performance.now();
    let last = start,
      samples = [];
    function sample(now) {
      if (now - last >= 1000 / hz - 1) {
        samples.push(now - last);
        last = now;
      }
      if (now - start < 650) frame.current = requestAnimationFrame(sample);
      else {
        const avg = samples.length
          ? samples.reduce((a, b) => a + b, 0) / samples.length
          : 0;
        report(
          "释放后 " +
            Math.abs(list.current.scrollTop - released).toFixed(1) +
            " px · 采样间隔 " +
            avg.toFixed(1) +
            " ms",
        );
      }
    }
    frame.current = requestAnimationFrame(sample);
  }
  return (
    <section className="fn-lab">
      <label>
        观测频率
        <select value={hz} onChange={(e) => rate(+e.target.value)}>
          <option value={60}>60 Hz</option>
          <option value={15}>15 Hz</option>
        </select>
      </label>
      <div onMouseUpCapture={record} onTouchEndCapture={record}>
        <ScrollContainer
          ref={list}
          className="inertia-scroll-surface"
          mouseScroll={{ inertia: !(avoid || linear || broken) }}
          style={{ height: 185, overflow: "auto" }}
          aria-label="拖动档案列表"
        >
          {rules.map((r, i) => (
            <div
              key={r.id}
              style={{
                padding: "9px 12px",
                background: i % 2 ? "#f4f5ed" : "white",
              }}
            >
              {i + 1}. {r.name}
            </div>
          ))}
        </ScrollContainer>
      </div>
      <output>{reading}</output>
    </section>
  );
}
