import React, { useEffect, useRef, useState } from "react";
import "./styles.css";
const origin = { x: 0, y: 0, k: 1 };
function scaled(view, factor, x = 0, y = 0) {
  const k = Math.min(4, Math.max(0.25, view.k * factor));
  return {
    k,
    x: x + ((view.x - x) * k) / view.k,
    y: y + ((view.y - y) * k) / view.k,
  };
}
export default function PanZoomCanvas({ children }) {
  const [view, setView] = useState(origin),
    [resetting, setResetting] = useState(false);
  const surface = useRef(null),
    drag = useRef(null);
  useEffect(() => {
    const node = surface.current;
    function wheel(e) {
      e.preventDefault();
      const r = node.getBoundingClientRect();
      setResetting(false);
      setView((v) =>
        scaled(
          v,
          Math.exp(-e.deltaY * (e.deltaMode ? 16 : 1) * 0.002),
          e.clientX - r.left - r.width / 2,
          e.clientY - r.top - r.height / 2,
        ),
      );
    }
    node.addEventListener("wheel", wheel, { passive: false });
    return () => node.removeEventListener("wheel", wheel);
  }, []);
  function reset() {
    setResetting(true);
    setView(origin);
  }
  function zoom(factor) {
    setResetting(false);
    setView((v) => scaled(v, factor));
  }
  return (
    <section className="type-canvas">
      <div
        ref={surface}
        className="type-surface"
        aria-label="字形画布"
        tabIndex={0}
        onKeyDown={(e) => {
          const delta = {
            ArrowUp: [0, -24],
            ArrowDown: [0, 24],
            ArrowLeft: [-24, 0],
            ArrowRight: [24, 0],
          }[e.key];
          if (delta) {
            e.preventDefault();
            setResetting(false);
            setView((v) => ({ ...v, x: v.x + delta[0], y: v.y + delta[1] }));
          }
        }}
        onDoubleClick={reset}
        onPointerDown={(e) => {
          if (e.button || !e.isPrimary) return;
          setResetting(false);
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
          d.x = e.clientX;
          d.y = e.clientY;
          setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        <div
          className={"type-world" + (resetting ? " returning" : "")}
          style={{
            transform: `translate3d(${view.x}px,${view.y}px,0) scale(${view.k})`,
          }}
        >
          {children ?? (
            <article>
              <small>GARAMOND　/　ITALIC</small>
              <em>Aa</em>
            </article>
          )}
        </div>
      </div>
      <div className="type-tools">
        <button aria-label="放大" onClick={() => zoom(1.25)}>
          +
        </button>
        <output>{Math.round(view.k * 100)}%</output>
        <button aria-label="缩小" onClick={() => zoom(0.8)}>
          −
        </button>
        <button onClick={reset}>复位</button>
      </div>
    </section>
  );
}
