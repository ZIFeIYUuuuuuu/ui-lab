import React, {
  useState as state,
  useEffect as effect,
  useRef as ref,
} from "react";
import "./styles.css";
import { ChevronDown, Users } from "lucide-react";
export default function Widget() {
  const [days, set] = state(7),
    [n, hover] = state(null),
    a = [
      24, 31, 29, 33, 40, 32, 38, 42, 39, 34, 48, 49, 44, 55, 61, 49, 57, 65,
      66, 59, 51, 61, 53, 64, 57, 73, 68, 82, 75, 88,
    ].slice(-days),
    x = (i) => (i * 300) / (days - 1),
    points = a.map((v, i) => x(i) + "," + (100 - v)).join(" ");
  return (
    <section className="craft-untitled-kpi">
      <article className="box">
        <div className="row">
          <Users />
          Active users
          <button
            className="end"
            onClick={() => {
              set(days === 7 ? 30 : 7);
              hover(null);
            }}
          >
            {days} days <ChevronDown />
          </button>
        </div>
        <h1>
          {a.at(-1) * 100}{" "}
          <small>↗ {Math.round(100 * (a.at(-1) / a[0] - 1))}%</small>
        </h1>
        <div
          className="chart"
          onPointerLeave={() => hover(null)}
          onPointerMove={(e) => {
            let r = e.currentTarget.getBoundingClientRect();
            hover(Math.round(((e.clientX - r.left) / r.width) * (days - 1)));
          }}
        >
          <svg className="pop" key={days} viewBox="0 0 300 100">
            <defs>
              <linearGradient id="kpi" x2="0" y2="1">
                <stop stopColor="#15b67c" stopOpacity=".23" />
                <stop offset="1" stopColor="#fff" />
              </linearGradient>
            </defs>
            <polygon points={"0,100 " + points + " 300,100"} fill="url(#kpi)" />
            <polyline
              points={points}
              stroke="#079668"
              fill="none"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {n !== null && (
              <circle
                cx={x(n)}
                cy={100 - a[n]}
                r="4"
                fill="#079668"
                stroke="white"
              />
            )}
          </svg>
          {n !== null && (
            <output
              style={{
                left: Math.min(80, Math.max(20, x(n) / 3)) + "%",
                bottom: a[n] + "%",
              }}
            >
              Day {n + 1} · {a[n] * 100}
            </output>
          )}
        </div>
      </article>
    </section>
  );
}
