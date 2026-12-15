import React from "react";

import FlowingMenu from "./FlowingMenu.jsx";
import photo0 from "./assets/0.jpg";
import photo1 from "./assets/1.jpg";
import photo2 from "./assets/2.jpg";
export default function Index() {
  return (
    <div style={{ width: "100vw", height: "100dvh" }}>
      <FlowingMenu
        items={[
          { text: "Summits", image: photo0 },
          { text: "Lakes", image: photo1 },
          { text: "Dunes", image: photo2 },
        ]}
        showIndex
        showArrow
      />
    </div>
  );
}
