import React from "react";
import Carousel from "./Carousel.jsx";
import photo0 from "./assets/1472214103451-9374bd1c798e.jpg";
import photo1 from "./assets/1500530855697-b586d89ba3ee.jpg";
import photo2 from "./assets/1507525428034-b723cf961d3e.jpg";
import photo3 from "./assets/1518837695005-2083093ee35b.jpg";
import photo4 from "./assets/1464822759023-fed622ff2c3b.jpg";

const images = [photo0, photo1, photo2, photo3, photo4];
const titles = ["Meadows", "Trails", "Coast", "Tide", "Summit"];
const items = images.map((image, index) => {
  const title = titles[index];
  return { image, title };
});

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  return <Carousel items={items} baseWidth={small ? 260 : 370} arrows loop />;
}
