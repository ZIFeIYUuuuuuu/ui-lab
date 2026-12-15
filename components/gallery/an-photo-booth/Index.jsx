import React from "react";
import Effect from "./photo-booth.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    collections: [
      new URL("./assets/0.jpg", import.meta.url).href,
      new URL("./assets/1.jpg", import.meta.url).href,
      new URL("./assets/2.jpg", import.meta.url).href,
      new URL("./assets/3.jpg", import.meta.url).href,
    ],
    className: "scale-1.3",
};

export default function Index() {
  return <Effect {...props} />;
}
