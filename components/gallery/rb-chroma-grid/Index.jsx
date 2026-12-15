import React from "react";
import ChromaGrid from "./ChromaGrid.jsx";
import photo0 from "./assets/1500530855697-b586d89ba3ee.jpg";
import photo1 from "./assets/1507525428034-b723cf961d3e.jpg";
import photo2 from "./assets/1518837695005-2083093ee35b.jpg";
import photo3 from "./assets/1464822759023-fed622ff2c3b.jpg";
import photo4 from "./assets/1469474968028-56623f02e42e.jpg";
import photo5 from "./assets/1470071459604-3b5ec3a7fe05.jpg";

const images = [photo0, photo1, photo2, photo3, photo4, photo5];
const titles = ["Trails", "Coast", "Tide", "Summit", "Horizon", "Mist"];
const items = images.map((image, index) => {
  const title = titles[index];
  return { image, title };
});

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  return (
    <ChromaGrid
      items={items}
      minCardWidth={100}
      radius={small ? 110 : 220}
      showInfo={false}
    />
  );
}
