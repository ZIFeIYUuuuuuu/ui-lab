import React, { useRef, useState } from "react";
import { Volume, Volume1, Volume2, VolumeX } from "lucide-react";
import "./style.css";

export default function PrecisionSlider({ initialValue = 26, onChange }) {
  const [value, setValue] = useState(initialValue);
  const [expanded, setExpanded] = useState(false);
  const drag = useRef(null);
  const Icon = value === 0 ? VolumeX : value < 15 ? Volume : value < 50 ? Volume1 : Volume2;
  function change(next) {
    const clamped = Math.min(100, Math.max(0, next));
    setValue(clamped);
    onChange?.(clamped);
    return clamped;
  }
  function begin(event) {
    if (drag.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointer: event.pointerId, left: event.clientX, top: event.clientY, value };
    setExpanded(true);
  }
  function move(event) {
    const start = drag.current;
    if (start?.pointer !== event.pointerId) return;
    const precision = 1 + Math.abs(event.clientY - start.top) / 145;
    start.value = change(start.value + ((event.clientX - start.left) * 100) / (260 * precision));
    start.left = event.clientX;
  }
  return (
    <div className="precision-volume">
      <div
        className="precision-rail"
        role="slider"
        aria-label="Volume"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        aria-valuetext={Math.round(value) + "%"}
        data-open={expanded}
        onPointerDown={begin}
        onPointerMove={move}
        onLostPointerCapture={(event) => {
          if (drag.current?.pointer === event.pointerId) {
            drag.current = null;
            setExpanded(false);
          }
        }}
        onKeyDown={(event) => {
          const delta = event.shiftKey ? 10 : 1;
          const keys = {
            Home: 0,
            End: 100,
            ArrowLeft: value - delta,
            ArrowDown: value - delta,
            ArrowRight: value + delta,
            ArrowUp: value + delta,
          };
          if (!Object.hasOwn(keys, event.key)) return;
          event.preventDefault();
          change(keys[event.key]);
        }}
      >
        <div className="precision-track">
          <div style={{ width: value + "%" }} />
        </div>
        <Icon size={22} strokeWidth={1.75} fill="white" aria-hidden="true" />
      </div>
      <span aria-hidden="true">Hold and drag</span>
    </div>
  );
}
