import React from "react";
import Effect from "./dither-image.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    src: new URL("./assets/0.jpg", import.meta.url).href,
    alt: "Curved glass building as a one-bit ordered dither",
    matrix: 4,
    size: 3,
    contrast: 1.15,
    className: "aspect-[4/5] w-[min(420px,85vw,calc(80dvh_-_26px))] rounded-lg cursor-zoom-in select-none active:[&>img]:opacity-100 active:[&>canvas]:opacity-0",
};

export default function Index() {
  return <Effect {...props} />;
}
