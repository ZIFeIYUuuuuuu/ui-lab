import React from "react";
import "./style.css";

import { useReducedMotion } from "motion/react";
export default function Index() {
  const reduced = useReducedMotion(),
    [value, set] = React.useState(50),
    state = React.useRef({ v: 50 }).current;
  React.useEffect(() => () => cancelAnimationFrame(state.frame), [state]);
  function update(v) {
    set((state.v = Math.max(0, Math.min(120, v))));
  }
  function move(e) {
    if (state.id !== e.pointerId) return;
    const dx = (state.x - e.clientX) / 10;
    state.speed = dx / Math.max(8, e.timeStamp - state.t);
    state.x = e.clientX;
    state.t = e.timeStamp;
    state.raw = Math.min(120, Math.max(0, state.raw + dx));
    let d = state.raw - Math.round(state.raw / 10) * 10;
    update(state.raw - d * Math.exp(-d * d));
  }
  function end(e) {
    if (state.id !== e.pointerId) return;
    state.id = null;
    let speed =
      reduced || e.type === "pointercancel" || e.timeStamp - state.t > 80
        ? 0
        : Math.max(-0.14, Math.min(0.14, state.speed || 0));
    let last = performance.now();
    function coast(now) {
      let dt = Math.min(40, now - last);
      last = now;
      let d = Math.round(state.v / 10) * 10 - state.v;
      if (Math.abs(speed) > 0.003) {
        update(state.v + speed * dt * (Math.abs(d) < 0.75 ? 0.48 : 1));
        speed *= Math.exp(-dt / 170);
      } else {
        let target = Math.abs(d) < 1.5 ? state.v + d : Math.round(state.v);
        if (reduced || Math.abs(target - state.v) < 0.01) return update(target);
        update(state.v + (target - state.v) * (1 - Math.exp(-dt / 46)));
      }
      state.frame = requestAnimationFrame(coast);
    }
    coast(last);
  }
  return (
    <div
      className="r5dial"
      role="slider"
      aria-label="Focal length"
      aria-valuenow={+value.toFixed(1)}
      aria-valuemin={0}
      aria-valuemax={120}
      tabIndex={0}
      onKeyDown={(e) => {
        let target = {
          ArrowRight: value + 1,
          ArrowLeft: value - 1,
          Home: 0,
          End: 120,
        }[e.key];
        if (target != null) {
          e.preventDefault();
          cancelAnimationFrame(state.frame);
          update(Math.round(target));
        }
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button) return;
        cancelAnimationFrame(state.frame);
        e.currentTarget.setPointerCapture(e.pointerId);
        Object.assign(state, {
          id: e.pointerId,
          x: e.clientX,
          t: e.timeStamp,
          raw: state.v,
          speed: 0,
        });
      }}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <small>FOCAL LENGTH</small>
      <div>
        {value.toFixed(1)}
        <sup>mm</sup>
      </div>
      <section>
        <article style={{ transform: "translateX(" + -value * 10 + "px)" }}>
          {Array.from({ length: 121 }, (_, n) => (
            <i
              key={n}
              style={{
                left: n * 10,
                height: n % 10 === 0 ? 34 : n % 5 === 0 ? 23 : 13,
              }}
            >
              {n % 10 === 0 && <span>{n}</span>}
            </i>
          ))}
        </article>
      </section>
    </div>
  );
}
