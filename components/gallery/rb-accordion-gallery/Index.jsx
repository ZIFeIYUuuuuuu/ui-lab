import React from "react";
import AccordionGallery from "./AccordionGallery.jsx";
import photo0 from "./assets/1464822759023-fed622ff2c3b.jpg";
import photo1 from "./assets/1469474968028-56623f02e42e.jpg";
import photo2 from "./assets/1470071459604-3b5ec3a7fe05.jpg";
import photo3 from "./assets/1470252649378-9c29740c9fa8.jpg";
import photo4 from "./assets/1470770841072-f978cf4d019e.jpg";

const images = [photo0, photo1, photo2, photo3, photo4];
const titles = ["Summit", "Horizon", "Mist", "Dawn", "Haven"];
const items = images.map((image, index) => {
  const title = titles[index];
  return { image, label: title };
});

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  return <AccordionGallery items={items} height={small ? 246 : 400} />;
}
