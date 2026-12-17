import React, { useState, useEffect, useRef } from "react";
import { Wheel } from "spin-wheel";
const prizes = [
  "10 pts",
  "50 pts",
  "20 pts",
  "100 pts",
  "30 pts",
  "5 pts",
  "25 pts",
  "75 pts",
];
import "./demo.css";
export default function Demo() {
  const host = useRef(null),
    wheel = useRef(null),
    [result, set] = useState("Try your luck");
  useEffect(() => {
    const w = new Wheel(host.current, {
      rotation: 22.5,
      items: prizes.map((label) => ({ label })),
      itemBackgroundColors: ["#623edf", "#ffe58b", "#ed7f69", "#b9a6ff"],
      itemLabelColors: ["white", "#34274e", "#34274e", "#34274e"],
      itemLabelFont: "Arial",
      itemLabelFontSizeMax: 17,
      borderWidth: 3,
      borderColor: "#352950",
      lineWidth: 1,
      lineColor: "#352950",
      onSpin: () => set("Spinning…"),
      onRest: (e) => set(prizes[e.currentIndex]),
    });
    wheel.current = w;
    return () => w.remove();
  }, []);
  return (
    <main>
      <section ref={host} />
      <aside>
        <output aria-live="polite">{result}</output>
        <button
          className="primary"
          disabled={result === "Spinning…"}
          onClick={() =>
            wheel.current.spinToItem(
              Math.floor(Math.random() * prizes.length),
              2600,
              true,
              4,
            )
          }
        >
          Spin
        </button>
      </aside>
    </main>
  );
}
