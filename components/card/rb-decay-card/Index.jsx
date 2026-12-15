import React from "react";
import DecayCard from "./DecayCard.jsx";
import photo0 from "./assets/1469474968028-56623f02e42e.jpg";

const images = [photo0];

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  return (
    <DecayCard
      image={images[0]}
      width={small ? 178 : 285}
      height={small ? 225 : 365}
    />
  );
}
