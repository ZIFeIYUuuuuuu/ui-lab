import React from "react";
import Component from "./card-stack.tsx";
import "./demo.css";

const cards = [
  {
    id: "sun", title: "Low Sun", subtitle: "Print 01 · Photography",
    art: <img className="size-full object-cover" draggable={false} alt="Low Sun" src={new URL("./assets/sun.jpg", import.meta.url).href} />,
    description: "The last rays of light over the valley.",
    specs: [{ label: "Size", value: "40 × 50 cm" }, { label: "Paper", value: "Matte" }],
    price: "$48",
  },
  {
    id: "ridge", title: "Ridge Line", subtitle: "Print 02 · Photography",
    art: <img className="size-full object-cover" draggable={false} alt="Ridge Line" src={new URL("./assets/ridge.jpg", import.meta.url).href} />,
    description: "A ridge above the clouds.",
    specs: [{ label: "Size", value: "40 × 50 cm" }, { label: "Paper", value: "Matte" }],
    price: "$72",
  },
  {
    id: "tide", title: "High Tide", subtitle: "Print 03 · Photography",
    art: <img className="size-full object-cover" draggable={false} alt="High Tide" src={new URL("./assets/tide.jpg", import.meta.url).href} />,
    description: "Foam curls across a breaking wave.",
    specs: [{ label: "Size", value: "40 × 50 cm" }, { label: "Paper", value: "Matte" }],
    price: "$40",
  },
  {
    id: "night", title: "Milky Way", subtitle: "Print 04 · Photography",
    art: <img className="size-full object-cover" draggable={false} alt="Milky Way" src={new URL("./assets/night.jpg", import.meta.url).href} />,
    description: "A night sky filled with stars.",
    specs: [{ label: "Size", value: "40 × 50 cm" }, { label: "Paper", value: "Matte" }],
    price: "$56",
  },
  {
    id: "salt", title: "Forest Floor", subtitle: "Print 05 · Photography",
    art: <img className="size-full object-cover" draggable={false} alt="Forest Floor" src={new URL("./assets/salt.jpg", import.meta.url).href} />,
    description: "Light filters through a green canopy.",
    specs: [{ label: "Size", value: "40 × 50 cm" }, { label: "Paper", value: "Matte" }],
    price: "$64",
  },
];

export default function Demo() {
  return <Component cards={cards} />;
}
