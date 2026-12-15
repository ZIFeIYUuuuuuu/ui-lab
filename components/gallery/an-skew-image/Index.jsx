import React from "react";
import Effect from "./skew-image.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    src: new URL("./assets/0.jpg", import.meta.url).href,
    alt: "Random",
};

export default function Index() {
  return <Effect {...props} />;
}
