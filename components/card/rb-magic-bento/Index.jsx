import React from "react";

import MagicBento from "./MagicBento.jsx";

export default function Index() {
  return (
    <div style={{ width: 960, zoom: "min(0.78, 94vw / 960px, 90vh / 624px)" }}>
      <MagicBento enableStars enableTilt />
    </div>
  );
}
