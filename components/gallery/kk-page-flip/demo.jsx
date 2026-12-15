import React from "react";
import { createRoot } from "react-dom/client";
import Component from "./page-flip.tsx";
import photo0 from "./assets/1464822759023-fed622ff2c3b.jpg";
import photo1 from "./assets/1470071459604-3b5ec3a7fe05.jpg";
import photo2 from "./assets/1470770841072-f978cf4d019e.jpg";
import photo3 from "./assets/1472396961693-142e6e269027.jpg";

const pages = [photo0, photo1, photo2, photo3].map((src, index) => (
  <img key={src} src={src} alt={["Mountain peaks", "Forest mist", "Lakeside cabin", "Deer"][index]} className="size-full object-cover" />
));

createRoot(document.getElementById("root")).render(<Component pages={pages} />);
