import React from "react";

import HoloCard from "./HoloCard.jsx";
import photo0 from "./assets/0.jpg";
import photo1 from "./assets/1.jpg";
export default function Index() {
  return (
    <HoloCard
      image={photo1}
      backImage={photo0}
      alt="Mountain and desert"
      style={{ width: "min(54vh, 290px)" }}
    />
  );
}
