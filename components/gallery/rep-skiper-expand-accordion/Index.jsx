import React, { useState } from "react";
import "./style.css";
export default function Gallery() {
  const [active, set] = useState(1);
  return (
    <main>
      {[
        "High peaks",
        "Still waters",
        "First light",
        "Open road",
        "Deep woods",
      ].map((title, i) => (
        <button
          key={title}
          aria-pressed={i === active}
          onPointerEnter={(e) => e.pointerType === "mouse" && set(i)}
          onClick={() => set(i)}
        >
          <img
            src={new URL(`./assets/${i}.jpg`, import.meta.url).href}
            alt=""
          />
          <small>0{i + 1}</small>
          <span>{title}</span>
        </button>
      ))}
    </main>
  );
}
