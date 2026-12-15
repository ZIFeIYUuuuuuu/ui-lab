import React from "react";
import Effect from "./riso-print.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    src: new URL("./assets/0.png", import.meta.url).href,
    alt: "Lemon and grapefruit printed in pink and blue spot inks",
    inks: ["#ff48b0", "#0078bf"],
    misregistration: 2,
    grain: 0.4,
    screen: "grain",
    className: "aspect-[4/5] w-[min(420px,85vw,calc(80dvh_-_26px))] rounded-lg cursor-zoom-in select-none active:[&>img]:opacity-100 active:[&>canvas]:opacity-0 bg-[#f7f3ea]",
};

export default function Index() {
  return <Effect {...props} />;
}
