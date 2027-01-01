import React, { useId, useLayoutEffect, useRef, useState } from "react";
import "./style.css";

const profile =
  "M3 195 L14 195 20 184 24 184 38 199 56 199 62 194 71 203 99 182 110 191 119 177 139 171 146 149 158 146 164 135 170 135 182 156 198 149 210 104 224 105 234 88 241 94 247 89 257 102 266 64 283 70 297 56 315 56 324 56 332 81 338 80 346 61 361 61";

export default function GraphSlider({ path = profile, startMinute = 455, duration = 60, onChange }) {
  const id = useId();
  const line = useRef(null);
  const [progress, setProgress] = useState(1);
  const [point, setPoint] = useState({ x: 361, y: 61 });
  useLayoutEffect(() => {
    const trace = line.current;
    setPoint(trace.getPointAtLength(trace.getTotalLength() * progress));
  }, [progress, path]);
  function change(value) {
    const next = Math.max(0, Math.min(value, 1));
    setProgress(next);
    onChange?.(startMinute + Math.round(duration * next));
  }
  function scrub(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    change((event.clientX - bounds.left) / bounds.width);
  }
  const minutes = startMinute + Math.round(duration * progress);
  const hour = Math.floor(minutes / 60) % 24;
  const time =
    (hour % 12 || 12) + ":" + String(minutes % 60).padStart(2, "0") + (hour < 12 ? " AM" : " PM");
  return (
    <div
      className="graph-slider"
      role="slider"
      tabIndex={0}
      aria-label="Time"
      aria-valuetext={time}
      aria-valuenow={Math.round(progress * duration)}
      aria-valuemin={0}
      aria-valuemax={duration}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        scrub(event);
      }}
      onPointerMove={scrub}
      onKeyDown={(event) => {
        const steps = {
          ArrowRight: 1,
          ArrowUp: 1,
          ArrowLeft: -1,
          ArrowDown: -1,
          Home: -duration,
          End: duration,
        };
        if (!Object.hasOwn(steps, event.key)) return;
        event.preventDefault();
        change(progress + steps[event.key] / duration);
      }}
    >
      <svg viewBox="0 0 366 217" aria-hidden="true">
        <defs>
          <path id={id} d={path} ref={line} />
          <clipPath id={id + "-clip"}>
            <rect width={point.x} height="217" />
          </clipPath>
          {["#aaa", "#0091ff"].map((tone, index) => (
            <linearGradient key={tone} id={id + "-shade" + index} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={tone} stopOpacity={0.17} />
              <stop offset="100%" stopColor={tone} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        {["#ccc", "#0091ff"].map((tone, index) => (
          <g key={tone} clipPath={index ? "url(#" + id + "-clip)" : undefined}>
            <path d={path + " L361 214 H3 Z"} fill={"url(#" + id + "-shade" + index + ")"} />
            <use
              href={"#" + id}
              fill="none"
              stroke={tone}
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}
        <path d={"M" + point.x + " 18V208"} stroke="#000" strokeOpacity=".09" strokeWidth="2" />
        <circle cx={point.x} cy={point.y} r="7.5" fill="#0091ff" stroke="white" strokeWidth="2" />
      </svg>
      <output style={{ left: "clamp(10px," + (point.x / 366) * 100 + "%,calc(100% - 10px))" }}>
        {time}
      </output>
    </div>
  );
}
