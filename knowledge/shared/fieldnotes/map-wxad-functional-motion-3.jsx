import React, { useState, useRef, useEffect, useId } from "react";
export default function Specimen({ avoid = false }) {
  const names = ["原寸", "放大", "适配"],
    uid = useId(),
    timer = useRef();
  const [active, setActive] = useState(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  function enter(i) {
    clearTimeout(timer.current);
    if (active !== null && !avoid) setActive(i);
    else timer.current = setTimeout(() => setActive(i), 350);
  }
  function leave() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(null), avoid ? 0 : 130);
  }
  return (
    <>
      <div
        className="fn-row"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            clearTimeout(timer.current);
            setActive(null);
          }
        }}
      >
        {names.map((s, i) => (
          <button
            key={s}
            aria-describedby={active === i ? uid : undefined}
            onFocus={() => enter(i)}
            onPointerEnter={() => enter(i)}
            onBlur={leave}
            onPointerLeave={leave}
            onClick={() => enter(i)}
          >
            {s}
          </button>
        ))}
      </div>
      {active !== null && (
        <div
          role="tooltip"
          id={uid}
          className="fn-paper"
          key={avoid ? active : "shell"}
        >
          {["在原尺寸检查版式", "放大图像细节", "将图稿放回视口"][active]}
        </div>
      )}
    </>
  );
}
