import React from "react";
import { createRoot } from "react-dom/client";
import "../../_shared/tailwind-stage.css";
globalThis.React = React;
const { default: Demo } = await import("./carousel-cards.tsx");

const items = [
  {
    id: "lisbon",
    title: "Weekend in Lisbon",
    location: "Lisbon, Portugal",
    image: new URL("./assets/lisbon.jpg", import.meta.url).href,
    badge: "2 nights",
    dates: "Oct 24 – 26",
    price: 340,
    rating: 4.92,
    reviewCount: 318,
  },
  {
    id: "dolomites",
    title: "Slow days in the Dolomites",
    location: "Val Gardena, Italy",
    image: new URL("./assets/dolomites.jpg", import.meta.url).href,
    badge: "4 nights",
    dates: "Nov 3 – 7",
    price: 610,
    rating: 4.97,
    reviewCount: 142,
  },
  {
    id: "dunes",
    title: "Two nights in the dunes",
    location: "Merzouga, Morocco",
    image: new URL("./assets/dunes.jpg", import.meta.url).href,
    badge: "2 nights",
    dates: "Nov 14 – 16",
    price: 280,
    rating: 4.88,
    reviewCount: 96,
  },
  {
    id: "lapland",
    title: "Lake cabin under the aurora",
    location: "Inari, Finland",
    image: new URL("./assets/lapland.jpg", import.meta.url).href,
    badge: "3 nights",
    dates: "Dec 5 – 8",
    price: 520,
    rating: 4.95,
    reviewCount: 210,
  },
  {
    id: "naxos",
    title: "Island hopping by ferry",
    location: "Naxos, Greece",
    image: new URL("./assets/naxos.jpg", import.meta.url).href,
    badge: "5 nights",
    dates: "May 9 – 14",
    price: 740,
    rating: 4.9,
    reviewCount: 187,
  },
  {
    id: "tokyo",
    title: "Late trains and night markets",
    location: "Tokyo, Japan",
    image: new URL("./assets/tokyo.jpg", import.meta.url).href,
    badge: "4 nights",
    dates: "Mar 20 – 24",
    price: 890,
    rating: 4.96,
    reviewCount: 402,
  },
  {
    id: "ubud",
    title: "Rice terraces at dawn",
    location: "Ubud, Indonesia",
    image: new URL("./assets/ubud.jpg", import.meta.url).href,
    badge: "3 nights",
    dates: "Jan 12 – 15",
    price: 390,
    rating: 4.91,
    reviewCount: 133,
  },
  {
    id: "coast-road",
    title: "Coast road, windows down",
    location: "Big Sur, United States",
    image: new URL("./assets/coast-road.jpg", import.meta.url).href,
    badge: "3 nights",
    dates: "Apr 2 – 5",
    price: 560,
    rating: 4.89,
    reviewCount: 158,
  },
];

const root = document.getElementById("root");
root.style.minHeight = "0";
document.body.style.display = "grid";
document.body.style.minHeight = "100dvh";
document.body.style.alignItems = "center";
function fit() {
  root.style.zoom = Math.min(1, innerWidth / 800, innerHeight / (root.offsetHeight + 4));
}
new ResizeObserver(fit).observe(root);
fit();
window.addEventListener("resize", fit);
createRoot(root).render(<Demo items={items} />);
