import React, { useState, useRef, useEffect } from "react";
export default function Specimen({ avoid = false }) {
  const list = useRef(null),
    [run, setRun] = useState(0),
    [result, setResult] = useState("等待采样");
  useEffect(() => {
    if (!run) return;
    let id,
      start = performance.now(),
      last = start,
      intervals = [];
    function frame(now) {
      intervals.push(now - last);
      last = now;
      if (now - start < 1000) id = requestAnimationFrame(frame);
      else
        setResult(
          `${intervals.length} 帧 · 最长 ${Math.max(...intervals).toFixed(1)} ms`,
        );
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [run]);
  return (
    <>
      <button onClick={() => setRun(run + 1)}>记录一秒帧间隔</button>
      <div
        ref={list}
        tabIndex={0}
        style={{ height: 120, overflow: "auto" }}
        onScroll={() => {
          if (avoid)
            for (const row of list.current.children) {
              row.style.paddingLeft = (list.current.scrollTop % 8) + "px";
              row.getBoundingClientRect();
            }
        }}
      >
        {Array.from({ length: 100 }, (_, i) => (
          <div key={i}>版次 {i + 1} · 校样档案</div>
        ))}
      </div>
      <output>{result}</output>
    </>
  );
}
