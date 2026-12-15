import React from "react";

export default function Image({ fill, unoptimized, sizes, style, ...props }) {
  const layout = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : {};
  return <img {...props} style={{ ...layout, ...style }} />;
}
