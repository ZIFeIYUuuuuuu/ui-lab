import React from "react";
import DriftWall from "./DriftWall.jsx";
import photo0 from "./assets/1470770841072-f978cf4d019e.jpg";
import photo1 from "./assets/1472214103451-9374bd1c798e.jpg";
import photo2 from "./assets/1500530855697-b586d89ba3ee.jpg";
import photo3 from "./assets/1507525428034-b723cf961d3e.jpg";
import photo4 from "./assets/1518837695005-2083093ee35b.jpg";
import photo5 from "./assets/1464822759023-fed622ff2c3b.jpg";
import photo6 from "./assets/1469474968028-56623f02e42e.jpg";
import photo7 from "./assets/1470071459604-3b5ec3a7fe05.jpg";
import photo8 from "./assets/1470252649378-9c29740c9fa8.jpg";

const images = [
  photo0,
  photo1,
  photo2,
  photo3,
  photo4,
  photo5,
  photo6,
  photo7,
  photo8,
];
const titles = [
  "Haven",
  "Meadows",
  "Trails",
  "Coast",
  "Tide",
  "Summit",
  "Horizon",
  "Mist",
  "Dawn",
];
const items = images.map((image, index) => {
  const title = titles[index];
  return { image, title };
});

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  // Load offscreen tiles before they drift into the small preview.
  React.useEffect(() => {
    for (const image of document.querySelectorAll(".drift-wall img")) {
      image.loading = "eager";
    }
  }, []);

  return (
    <DriftWall
      dim={0.18}
      fade={0.28}
      depth={40}
      turn={-7}
      items={items}
      tileWidth={small ? 114 : 200}
      tileHeight={small ? 80 : 132}
    />
  );
}
