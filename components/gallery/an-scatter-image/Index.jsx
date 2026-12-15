import React from "react";
import Effect from "./scatter-image.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    src: new URL("./assets/0.png", import.meta.url).href,
    alt: "Young woman in a cap against pink and yellow, built from small squares",
    gap: 4,
    radius: 80,
    force: 1,
    spring: 0.08,
    shape: "square",
    className: "aspect-[4/5] w-[min(420px,85vw,calc(80dvh_-_26px))] rounded-lg",
};

export default function Index() {
  return <Effect {...props} />;
}
