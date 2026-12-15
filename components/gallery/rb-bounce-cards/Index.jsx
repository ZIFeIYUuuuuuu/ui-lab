import React from "react";
import BounceCards from "./BounceCards.jsx";
import photo0 from "./assets/1470071459604-3b5ec3a7fe05.jpg";
import photo1 from "./assets/1470252649378-9c29740c9fa8.jpg";
import photo2 from "./assets/1470770841072-f978cf4d019e.jpg";
import photo3 from "./assets/1472214103451-9374bd1c798e.jpg";
import photo4 from "./assets/1500530855697-b586d89ba3ee.jpg";

const images = [photo0, photo1, photo2, photo3, photo4];

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  return (
    <BounceCards
      images={images}
      containerWidth={small ? 380 : 720}
      containerHeight={small ? 260 : 420}
      cardSize={small ? 125 : 210}
      spread={small ? 53 : 94}
      pushDistance={small ? 60 : 110}
    />
  );
}
