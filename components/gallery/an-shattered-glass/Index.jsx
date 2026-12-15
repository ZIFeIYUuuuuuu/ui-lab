import React from "react";
import Effect from "./shattered-glass.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    src: new URL("./assets/0.png", import.meta.url).href,
    alt: "Pansies behind broken glass",
    pointer: true,
    className: "aspect-[4/5] w-[min(420px,85vw,calc(80dvh_-_26px))] rounded-lg",
};

export default function Index() {
  return <Effect {...props} />;
}
