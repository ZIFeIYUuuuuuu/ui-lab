import React from "react";

export default function Image({ fill, unoptimized, ...props }) {
  return <img {...props} style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : undefined} />;
}
