import React, { useRef, useState, useEffect, useId } from "react";
import { useFloating, autoUpdate, offset, shift } from "@floating-ui/react";
import "./styles.css";
const tools = [
  ["左对齐", "A", "M4 3v18 M8 7h12 M8 12h8 M8 17h10"],
  ["裁切", "C", "M6 2v16h16 M2 6h16v16"],
  ["批注", "M", "M3 4h18v13H9l-6 4z M7 9h10"],
  [
    "放大",
    "Z",
    "M14 14l7 7 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M6 10h8 M10 6v8",
  ],
];
export default function Toolbar({ onSelect }) {
  const [active, setActive] = useState(null),
    [selected, select] = useState(0);
  const timer = useRef(),
    grace = useRef(0),
    id = useId();
  const { refs, floatingStyles } = useFloating({
    placement: "top",
    middleware: [offset(10), shift({ padding: 6 })],
    whileElementsMounted: autoUpdate,
  });
  useEffect(() => () => clearTimeout(timer.current), []);
  function enter(i, el, keyboard) {
    clearTimeout(timer.current);
    function show() {
      refs.setReference(el);
      setActive(i);
    }
    if (keyboard || active !== null || performance.now() < grace.current)
      show();
    else timer.current = setTimeout(show, 380);
  }
  function leave() {
    clearTimeout(timer.current);
    if (active !== null) {
      grace.current = performance.now() + 400;
      timer.current = setTimeout(() => setActive(null), 400);
    }
  }
  return (
    <div
      className="sg-toolbar"
      role="group"
      aria-label="画布工具"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          clearTimeout(timer.current);
          setActive(null);
        }
      }}
    >
      {tools.map(([name, key, path], i) => (
        <button
          key={key}
          aria-label={name}
          aria-pressed={i === selected}
          aria-describedby={active === i ? id : undefined}
          onClick={() => {
            select(i);
            onSelect?.(name);
          }}
          onPointerEnter={(e) => enter(i, e.currentTarget, false)}
          onPointerLeave={leave}
          onFocus={(e) => enter(i, e.currentTarget, true)}
          onBlur={leave}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={path} />
          </svg>
        </button>
      ))}
      {active !== null && (
        <div
          className="sg-tip"
          id={id}
          role="tooltip"
          ref={refs.setFloating}
          style={floatingStyles}
        >
          {tools[active][0]} <kbd>{tools[active][1]}</kbd>
        </div>
      )}
    </div>
  );
}
