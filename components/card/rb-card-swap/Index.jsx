import React from "react";

import CardSwap from "./CardSwap.jsx";
import photo0 from "./assets/0.jpg";
import photo1 from "./assets/1.jpg";
import photo2 from "./assets/2.jpg";
export default function Index() {
  return (
    <div style={{ width: "84vw", height: "80dvh" }}>
      <CardSwap
        items={[
          { title: "Dunes", image: photo0 },
          { title: "Lake", image: photo1 },
          { title: "Summit", image: photo2 },
        ]}
        cardDistance={40}
        verticalDistance={36}
      />
    </div>
  );
}
