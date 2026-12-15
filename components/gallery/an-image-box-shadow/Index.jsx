import React from "react";
import Effect from "./image-box-shadow.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    src: new URL("./assets/0.jpg", import.meta.url).href,
    alt: "Random",
    shadowSize: "hover:shadow-lg",
    shadowColor: "hover:shadow-green-400",
    className: "w-full object-cover",
};

export default function Index() {
  return <Effect {...props} />;
}
