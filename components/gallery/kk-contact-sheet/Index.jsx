import React from "react";
import Component from "./contact-sheet.tsx";
import "./demo.css";
import LAKE from "./assets/LAKE.jpg";
import RIDGE from "./assets/RIDGE.jpg";
import FOG from "./assets/FOG.jpg";
import PINES from "./assets/PINES.jpg";
import VALLEY from "./assets/VALLEY.jpg";
import PORTRAIT from "./assets/PORTRAIT.jpg";

const frames = [
  { src: LAKE, alt: "Lake under mountains, wide", zoom: 1 },
  {
    src: LAKE,
    alt: "Lake under mountains, closer",
    zoom: 1.25,
    x: 0.4,
    y: 0.6,
  },
  { src: FOG, alt: "Hills in fog", zoom: 1 },
  { src: FOG, alt: "Hills in fog, tighter", zoom: 1.3, x: 0.7, y: 0.5 },
  { src: PORTRAIT, alt: "Portrait, head and shoulders", zoom: 1, y: 0.3 },
  { src: PORTRAIT, alt: "Portrait, eyes closed in", zoom: 1.5, x: 0.5, y: 0.3 },
  { src: RIDGE, alt: "Ridge line at dusk", zoom: 1 },
  { src: RIDGE, alt: "Ridge line, the far peaks", zoom: 1.35, x: 0.85, y: 0.4 },
  { src: PINES, alt: "Pine forest, looking up", zoom: 1 },
  {
    src: PINES,
    alt: "Pine forest, light through trunks",
    zoom: 1.3,
    x: 0.3,
    y: 0.7,
  },
  { src: VALLEY, alt: "Valley road", zoom: 1 },
  { src: VALLEY, alt: "Valley road, the bend", zoom: 1.4, x: 0.6, y: 0.75 },
];

export default function Demo() {
  return <Component frames={frames} />;
}
