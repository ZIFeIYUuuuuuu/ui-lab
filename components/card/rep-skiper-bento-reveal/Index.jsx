import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
const photos = [
  new URL("./assets/1507525428034-b723cf961d3e.jpg", import.meta.url).href,
  new URL("./assets/1472214103451-9374bd1c798e.jpg", import.meta.url).href,
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470252649378-9c29740c9fa8.jpg", import.meta.url).href,
];
export default function Index() {
  const [n, set] = useState(-1);
  return (
    <div
      className="bento-reveal grid"
      onPointerLeave={() => set(-1)}
      style={{
        gridTemplateColumns: n < 0 ? "1fr 1fr" : n % 2 ? "1fr 2fr" : "2fr 1fr",
        gridTemplateRows: n < 0 ? "1fr 1fr" : n > 1 ? "1fr 2fr" : "2fr 1fr",
      }}
    >
      {photos.map((src, i) => (
        <button
          className="relative overflow-hidden"
          key={src}
          onFocus={() => set(i)}
          onPointerEnter={() => set(i)}
          onPointerMove={(e) => {
            const b = e.currentTarget,
              r = b.getBoundingClientRect();
            b.style.setProperty(
              "--spot",
              e.clientX - r.left + "px " + (e.clientY - r.top) + "px",
            );
          }}
          style={{ opacity: n === -1 || i === n ? 1 : 0.54 }}
        >
          <img src={src} alt="" />
          <span>{["Shore", "Meadow", "Ridge", "Dusk"][i]}</span>
        </button>
      ))}
    </div>
  );
}
