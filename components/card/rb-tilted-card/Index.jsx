import React from "react";

import TiltedCard from "./TiltedCard.jsx";
import photo0 from "./assets/0.jpg";
export default function Index() {
  const size = "min(68vh, 68vw, 340px)";
  return (
    <TiltedCard
      imageSrc={photo0}
      altText="Snowy mountain under the night sky"
      captionText="Alpine night"
      containerHeight={size}
      containerWidth={size}
      imageHeight={size}
      imageWidth={size}
    />
  );
}
