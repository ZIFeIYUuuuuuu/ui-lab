import React, { useRef, useState } from "react";
import Flicking from "@egjs/react-flicking";
import "@egjs/react-flicking/dist/flicking.css";
import rules from "virtual:fieldnotes-catalog";
export default function ReleaseFilmstrip({ fixedTravel = false }) {
  const released = useRef(null),
    api = useRef(null);
  const [reading, report] = useState("拖动胶片后松手");
  const measure = (e) => {
    if (released.current !== null)
      report(
        "释放后滑行 " +
          Math.abs(e.currentTarget.camera.position - released.current).toFixed(
            1,
          ) +
          " px",
      );
  };
  return (
    <section className="fn-lab">
      <Flicking
        ref={api}
        align="prev"
        bound
        panelsPerView={2}
        moveType={fixedTravel ? "snap" : "freeScroll"}
        onHoldStart={() => {
          released.current = null;
        }}
        onHoldEnd={(e) => {
          released.current = e.currentTarget.camera.position;
          report("释放后滑行 0 px");
        }}
        onMove={measure}
        onMoveEnd={measure}
      >
        {rules.slice(0, 18).map((r, i) => (
          <article
            key={r.id}
            style={{
              padding: 16,
              minHeight: 85,
              background: i % 2 ? "#dce6da" : "#eff3ed",
            }}
          >
            <small>胶片 {i + 1}</small>
            <p>{r.name}</p>
          </article>
        ))}
      </Flicking>
      <div>
        <button onClick={() => api.current.prev().catch(() => {})}>
          上一张
        </button>
        <button onClick={() => api.current.next().catch(() => {})}>
          下一张
        </button>
      </div>
      <output>{reading}</output>
    </section>
  );
}
