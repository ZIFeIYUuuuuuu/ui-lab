import React, { useRef, useState } from "react";
import { GripVertical } from "lucide-react";
import "./style.css";
const constrain = (number) => Math.max(3, Math.min(21, number));
export default function GridSpans() {
  const [span, change] = useState(7);
  const [gutter, select] = useState(16);
  const preview = useRef(null);
  const adjust = (event) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const bounds = preview.current.getBoundingClientRect();
    change(constrain(Math.round(((event.clientX - bounds.left) * 24) / bounds.width)));
  };
  return (
    <main className="foundation grid-guide">
      <div className="grid-panel">
        <header>
          <strong>24-column grid</strong>
          <output>
            {span} + {24 - span}
          </output>
        </header>
        <div
          className="col-track"
          ref={preview}
          style={{ "--left": span, "--rest": 24 - span, "--gutter": gutter + "px" }}
        >
          <div className="ruler">
            {Array.from({ length: 24 }, (_, index) => (
              <i key={index} data-set={index < span} />
            ))}
          </div>
          <div className="grid-row">
            <aside>
              <b>{span}</b>
            </aside>
            <section>
              <b>{24 - span}</b>
            </section>
          </div>
          <button
            type="button"
            aria-label="Sidebar span"
            role="slider"
            aria-valuemin={3}
            aria-valuemax={21}
            aria-valuenow={span}
            onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
            onPointerMove={adjust}
            onKeyDown={(event) => {
              const keys = { ArrowLeft: span - 1, ArrowRight: span + 1, Home: 3, End: 21 };
              if (Object.hasOwn(keys, event.key)) {
                event.preventDefault();
                change(constrain(keys[event.key]));
              }
            }}
          >
            <GripVertical size={15} />
          </button>
        </div>
      </div>
      <footer className="controls">
        <label>
          Gutter
          <select value={gutter} onChange={(event) => select(Number(event.target.value))}>
            {[16, 24, 32, 40].map((size) => (
              <option key={size} value={size}>
                {size}px
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            change(7);
            select(16);
          }}
        >
          Reset
        </button>
      </footer>
    </main>
  );
}
