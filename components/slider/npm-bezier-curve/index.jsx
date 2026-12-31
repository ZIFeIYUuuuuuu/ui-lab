import React, { useRef, useState } from "react";
import { BezierCurveEditor } from "react-bezier-curve-editor";
import { Play, RotateCcw } from "lucide-react";
import "react-bezier-curve-editor/index.css";
import "./style.css";

const standard = [0.25, 0.82, 0.55, 0.18];
const labels = ["Start X", "Start Y", "End X", "End Y"];

function nameHandles(element) {
  if (!element) return;
  element.querySelector(".start-control").setAttribute("aria-label", "Start handle");
  element.querySelector(".end-control").setAttribute("aria-label", "End handle");
}

export default function EasingEditor({ initialValue = standard, onChange }) {
  const [curve, setCurve] = useState(initialValue);
  const [draft, setDraft] = useState(null);
  const ball = useRef(null);
  function update(next) {
    setCurve(next);
    onChange?.(next);
  }
  function changeCoordinate(index, next) {
    update(curve.map((value, pos) => (pos === index ? next : value)));
  }
  function moveHandle(event) {
    if (!event.target.matches(".start-control,.end-control")) return;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
    const index = (event.target.matches(".start-control") ? 0 : 2) + (horizontal ? 0 : 1);
    const sign = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1;
    const next = curve[index] + sign * (event.shiftKey ? 0.1 : 0.01);
    changeCoordinate(index, Math.max(horizontal ? 0 : -0.19, Math.min(horizontal ? 1 : 1.19, next)));
  }
  function replay() {
    const dot = ball.current;
    dot.getAnimations().forEach((animation) => animation.cancel());
    const distance = dot.parentElement.clientWidth - dot.offsetWidth;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 950;
    dot.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + distance + "px)" }], {
      duration,
      easing: "cubic-bezier(" + curve.join(",") + ")",
      fill: "forwards",
    });
  }
  return (
    <section
      className="easing"
      aria-label="Cubic bezier easing"
      ref={nameHandles}
      onKeyDown={moveHandle}
    >
      <BezierCurveEditor
        size={156}
        outerAreaSize={30}
        value={curve}
        onChange={update}
        startHandleClassName="start-control"
        endHandleClassName="end-control"
        strokeWidth={2.5}
        enablePreview={false}
      />
      <div className="easing-panel">
        <header>
          Bezier
          <button aria-label="Reset" onClick={() => update(initialValue)}>
            <RotateCcw size={15} />
          </button>
        </header>
        {labels.map((label, index) => (
          <label key={label}>
            {label}
            <input
              type="number"
              step=".01"
              min={index % 2 ? -0.19 : 0}
              max={index % 2 ? 1.19 : 1}
              value={draft?.index === index ? draft.value : Number(curve[index].toFixed(2))}
              onBlur={() => setDraft(null)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
              onChange={(event) => {
                const input = event.currentTarget;
                setDraft({ index, value: input.value });
                if (input.value && !input.validity.rangeUnderflow && !input.validity.rangeOverflow)
                  changeCoordinate(index, input.valueAsNumber);
              }}
            />
          </label>
        ))}
        <div className="easing-play">
          <button aria-label="Play easing" onClick={replay}>
            <Play size={13} fill="currentColor" />
          </button>
          <div>
            <span ref={ball} />
          </div>
        </div>
      </div>
    </section>
  );
}
