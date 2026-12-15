import React from "react";
import Effect from "./tilted-cover.tsx";

// Upstream TSX uses the classic JSX runtime in this gallery.
globalThis.React ??= React;

const props = {
    direction: "left",
    tiltCover: true,
    image: {
      alt: "Statue of Liberty",
      src: new URL("./assets/0.jpg", import.meta.url).href,
    },
    children: (
      <div className="p-3">
        <div className="mb-2 text-lg font-semibold leading-tight text-foreground">
          Statue of Liberty
        </div>
        <p className="text-[13px] text-muted-foreground">
          The Statue of Liberty is a colossal neoclassical sculpture on Liberty Island in New York
          Harbor, within New York City.{" "}
        </p>
      </div>
    ),
};

export default function Index() {
  return <Effect {...props} />;
}
