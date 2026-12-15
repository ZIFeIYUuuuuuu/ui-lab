import React, { useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import "./styles.css";
const photos = [new URL("./assets/0.jpg", import.meta.url).href];
export default function Index() {
  const [x, set] = useState(48),
    [y, vertical] = useState(50),
    [zoom, show] = useState(false);
  function move(e) {
    const r = e.currentTarget.getBoundingClientRect();
    set(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
    vertical(
      Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)),
    );
  }
  const pair = (
    <>
      <img src={photos[0]} alt="山壁与松林" />
      <img
        src={photos[0]}
        alt=""
        style={{ clipPath: "inset(0 " + (100 - x) + "% 0 0)" }}
      />
    </>
  );
  return (
    <section
      role="slider"
      aria-label="原片占比"
      aria-valuenow={Math.round(x)}
      tabIndex={0}
      className="r13"
      onKeyDown={(e) => {
        const target = {
          ArrowLeft: x - 1,
          ArrowRight: x + 1,
          Home: 0,
          End: 100,
        }[e.key];
        if (target !== undefined) {
          e.preventDefault();
          set(Math.min(100, Math.max(0, target)));
        }
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
        show(true);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
      }}
      onLostPointerCapture={() => show(false)}
    >
      {pair}
      <div className="line" style={{ left: x + "%" }}>
        <span className="glass">
          <ChevronsLeftRight />
        </span>
      </div>
      <footer>
        <span className="glass">原片</span>
        <span className="glass">精修</span>
      </footer>
      {zoom && (
        <>
          <div
            className="fill lens"
            style={{
              transformOrigin: x + "% " + y + "%",
              clipPath: "circle(3em at " + x + "% " + y + "%)",
            }}
          >
            {pair}
          </div>
          <div className="rim" style={{ left: x + "%", top: y + "%" }} />
        </>
      )}
    </section>
  );
}
