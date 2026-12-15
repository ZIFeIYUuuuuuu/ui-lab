import React from "react";
import InfiniteSpiral from "./InfiniteSpiral.jsx";
import image0 from "./assets/0.jpg";
import image1 from "./assets/1.jpg";
import image2 from "./assets/2.jpg";
import image3 from "./assets/3.jpg";
import image4 from "./assets/4.jpg";
const photos = [image0, image1, image2, image3, image4];
export default function Index() {
  return (
    <div style={{ width: "100vw", height: "max(320px, 100vh)" }}>
      <InfiniteSpiral
        items={photos}
        radius={125}
        cardWidth={84}
        cardHeight={84}
      />
    </div>
  );
}
