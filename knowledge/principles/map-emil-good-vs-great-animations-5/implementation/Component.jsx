import React, { useEffect, useRef, useState } from "react";
import { springyEmojiCursor } from "cursor-effects";
import "./styles.css";

export default function SpringMarker({ avoid = false }) {
  const area = useRef(null),
    [active, enable] = useState(true);
  const [marks, setMarks] = useState([]);
  const passages = ["第 1 行 · 校对刊名", "第 2 行 · 核对署名", "第 3 行 · 确认日期"];
  useEffect(() => {
    if (!active || avoid || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const effect = springyEmojiCursor({ element: area.current, emoji: "✦" });
    return () => effect?.destroy?.();
  }, [active, avoid]);
  return (
    <section className="fn-lab">
      <div
        ref={area}
        style={{
          position: "relative",
          height: 155,
          overflow: "hidden",
          padding: 12,
          background: "#eaf0e8",
          cursor:
            avoid && active
              ? 'url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2224%22 height=%2224%22%3E%3Ctext x=%220%22 y=%2220%22 font-size=%2222%22%3E%E2%9C%A6%3C/text%3E%3C/svg%3E") 12 12, auto'
              : "auto",
          borderRadius: 12,
        }}
      >
        <h3>校对清样</h3>
        <ul style={{listStyle:"none",padding:0}}>
          {passages.map((line) => (
            <li key={line}><label><input type="checkbox" checked={marks.includes(line)}
              onChange={event => setMarks(previous => event.target.checked ? [...previous, line] : previous.filter(item => item !== line))} />
              {line}</label></li>
          ))}
        </ul>
      </div>
      <button onClick={() => enable(!active)}>
        {active ? "暂停指针反馈" : "恢复指针反馈"}
      </button>
      <output>{active ? "输入 · 光标跟随已启用" : "输入 · 静态校样"} · 已核 {marks.length} / {passages.length} 行</output>
    </section>
  );
}
