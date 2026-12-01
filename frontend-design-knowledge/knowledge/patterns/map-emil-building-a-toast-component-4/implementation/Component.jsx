import React, { useState, useRef } from "react";
import "./styles.css";
export default function Component({ avoid = false }) {
  const [items, setItems] = useState([]),
    [open, setOpen] = useState(false),
    [heights, setHeights] = useState({}),
    [notice, setNotice] = useState(""),
    host = useRef(null),
    serial = useRef(0);
  React.useLayoutEffect(() => {
    if (!host.current) return;
    const nodes = [...host.current.querySelectorAll("[data-note]")];
    function measure() {
      setHeights(
        Object.fromEntries(
          nodes.map((el) => [el.dataset.note, el.offsetHeight]),
        ),
      );
    }
    measure();
    const observer = new ResizeObserver(measure);
    nodes.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);
  function add() {
    const id = ++serial.current,
      text =
        id % 2 ? "校样已存档" : "内页校对完成，装订说明已更新到本次编辑记录。";
    setItems((list) => [{ id, text }, ...list]);
    setNotice("通知 " + id + " · " + text);
  }
  let offset = 0;
  const entries = items.map((item, i) => {
    const top = avoid ? 0 : open ? offset : i * 8;
    offset += (heights[item.id] || 48) + 6;
    return { ...item, top };
  });
  return (
    <section className="fn-lab" aria-label="连续添加通知并展开或收起">
      <div className="fn-controls">
        <button onClick={add}>添加通知</button>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "收起通知" : "展开通知"}
        </button>
      </div>
      <span
        aria-live="polite"
        style={{
          position: "absolute",
          clipPath: "inset(50%)",
          width: 1,
          height: 1,
          overflow: "hidden",
        }}
      >
        {notice}
      </span>
      <div
        ref={host}
        style={{
          position: "relative",
          height:
            open && !avoid
              ? offset
              : items.length
                ? (heights[items[0].id] || 48) + Math.min(items.length, 4) * 8
                : 0,
        }}
      >
        {entries.map(({ id, text, top }, i) => (
          <div
            data-note={id}
            key={id}
            className="fn-paper"
            inert={!open && i > 0}
            style={{
              position: "absolute",
              insetInline: 0,
              top: 0,
              visibility: !open && i >= 4 ? "hidden" : undefined,
              zIndex: avoid ? 1 : items.length - i,
              transform:
                "translateY(" +
                top +
                "px) scale(" +
                (avoid || open ? 1 : 1 - Math.min(i, 3) * 0.035) +
                ")",
              transition: "transform 180ms",
              transformOrigin: "center top",
            }}
          >
            {text}{" "}
            <button
              onClick={() =>
                setItems((list) => list.filter((item) => item.id !== id))
              }
            >
              移除 {id}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
