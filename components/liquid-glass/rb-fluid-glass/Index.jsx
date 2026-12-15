import React from "react";
import FluidGlass from "./FluidGlass.jsx";
import photo0 from "./assets/1500530855697-b586d89ba3ee.jpg";

const images = [photo0];

const small = window.innerWidth < 600;

globalThis.React ??= React;

export default function Index() {
  return <FluidGlass src={images[0]} size={small ? 165 : 260} />;
}
