import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { Sun } from "lucide-react";
export default function Widget() {
  const knob = false,
    [n, set] = state(64),
    [drag, start] = state(false),
    [extra, pull] = state(0);
  function update(v) {
    set(Math.max(0, Math.min(100, Math.round(v))));
  }
  function move(e) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    if (knob) {
      if (Math.hypot(x, y) > 10)
        update(50 + (Math.atan2(x, -y) * 180) / Math.PI / 2.7);
    } else {
      const v = 50 - (y / r.height) * 100;
      update(v);
      pull(Math.tanh((v > 100 ? v - 100 : v < 0 ? v : 0) / 42) * 0.16);
    }
  }
  return (
    <section className="craft-ios-brightness">
      <div className="device">
        <div
          tabIndex={0}
          role="slider"
          aria-label={knob ? "Gain" : "Brightness"}
          aria-valuenow={n}
          aria-valuemin={0}
          aria-valuemax={100}
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow")) {
              e.preventDefault();
              update(n + (/Up|Right/.test(e.key) ? 1 : -1));
            }
          }}
          onPointerDown={(e) => {
            start(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            move(e);
          }}
          onPointerMove={move}
          onLostPointerCapture={() => {
            start(false);
            pull(0);
          }}
          className="control"
          style={{
            transition: drag ? "none" : undefined,
            transformOrigin: extra > 0 ? "bottom" : "top",
            transform:
              "scale(" +
              (1 - Math.abs(extra) / 2) +
              "," +
              (1 + Math.abs(extra)) +
              ")",
          }}
        >
          {knob ? (
            <>
              {Array.from({ length: 41 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    transform: "rotate(" + (i * 6.75 - 135) + "deg)",
                    background: i <= n * 0.4 ? "#fe5518" : "#a1a19d",
                  }}
                />
              ))}
              <b style={{ transform: "rotate(" + (n * 2.7 - 135) + "deg)" }} />
            </>
          ) : (
            <>
              <aside style={{ height: n + "%" }} />
              <Sun style={{ transform: "rotate(" + n + "deg)" }} />
            </>
          )}
        </div>
        <output>
          {knob ? "GAIN  " : ""}
          {n}
          {knob ? "" : "%"}
        </output>
      </div>
    </section>
  );
}
