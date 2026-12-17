import React from "react";
import "../../_shared/tailwind-stage.css";
import "./styles.css";
import { useState } from "react";
const photos = [
  new URL("./assets/1500530855697-b586d89ba3ee.jpg", import.meta.url).href,
  new URL("./assets/1470770841072-f978cf4d019e.jpg", import.meta.url).href,
  new URL("./assets/1507525428034-b723cf961d3e.jpg", import.meta.url).href,
  new URL("./assets/1464822759023-fed622ff2c3b.jpg", import.meta.url).href,
  new URL("./assets/1470252649378-9c29740c9fa8.jpg", import.meta.url).href,
];
export default function Index() {
  const [n, set] = useState(2);
  return (
    <div className="film-strip flex">
      {photos.map((src, i) => (
        <button
          key={src}
          onPointerEnter={() => set(i)}
          onClick={() => set(i)}
          onFocus={() => set(i)}
          aria-pressed={i === n}
          style={{ flex: i === n ? 5 : 1 }}
        >
          <img src={src} alt="" />
          <small>▸ 0{i + 1}</small>
        </button>
      ))}
    </div>
  );
}
