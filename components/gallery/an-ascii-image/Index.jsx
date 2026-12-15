import React from "react";
import Effect from "./ascii-image.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    src: new URL("./assets/0.png", import.meta.url).href,
    alt: "Woman in a wide-brimmed hat, in black and white, drawn in text characters",
    charset: "ascii",
    size: 12,
    color: "ink",
    className: "aspect-[4/5] w-[min(420px,85vw,calc(80dvh_-_26px))] rounded-lg cursor-zoom-in select-none active:[&>img]:opacity-100 active:[&>canvas]:opacity-0",
};

export default function Index() {
  return <Effect {...props} />;
}
