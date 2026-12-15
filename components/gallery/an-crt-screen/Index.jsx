import React from "react";
import Effect from "./crt-screen.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    src: new URL("./assets/0.png", import.meta.url).href,
    alt: "Neon cacti at night on a cathode-ray tube",
    mask: "aperture",
    scanline: 0.5,
    curvature: 0.12,
    glow: 0.35,
    lineHeight: 3,
    media: "image",
    className: "aspect-[4/5] w-[min(420px,85vw,calc(80dvh_-_26px))] rounded-lg cursor-zoom-in select-none active:[&>img]:opacity-100 active:[&>canvas]:opacity-0",
};

export default function Index() {
  return <Effect {...props} />;
}
