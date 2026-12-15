import React from "react";
import MorphSlider from "./MorphSlider.jsx";
import image0 from "./assets/0.jpg";
import image1 from "./assets/1.jpg";
import image2 from "./assets/2.jpg";
import image3 from "./assets/3.jpg";
import image4 from "./assets/4.jpg";
const photos = [image0, image1, image2, image3, image4];
const names = ["Summit", "Mist", "Lake", "Horizon", "Night"];
export default function Index() {
  return (
    <div style={{ width: "90vw", height: "82vh" }}>
      <MorphSlider
        items={photos.map((image, i) => ({ image, caption: names[i] }))}
      />
    </div>
  );
}
