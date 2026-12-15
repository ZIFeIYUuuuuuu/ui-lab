import React from "react";
import DepthCarousel from "./DepthCarousel.jsx";
import photo0 from "./assets/1470071459604-3b5ec3a7fe05.jpg";
import photo1 from "./assets/1470252649378-9c29740c9fa8.jpg";
import photo2 from "./assets/1470770841072-f978cf4d019e.jpg";
import photo3 from "./assets/1472214103451-9374bd1c798e.jpg";
import photo4 from "./assets/1500530855697-b586d89ba3ee.jpg";
import photo5 from "./assets/1507525428034-b723cf961d3e.jpg";

const images = [photo0, photo1, photo2, photo3, photo4, photo5];
const titles = ["Mist", "Dawn", "Haven", "Meadows", "Trails", "Coast"];
const items = images.map((image, index) => {
  const title = titles[index];
  return { image, alt: title };
});

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  return (
    <DepthCarousel
      items={items}
      cardWidth={small ? 150 : 270}
      cardHeight={small ? 198 : 350}
      spread={small ? 48 : 90}
    />
  );
}
