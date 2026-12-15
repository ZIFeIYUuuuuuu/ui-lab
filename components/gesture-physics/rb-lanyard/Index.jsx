import React from "react";
import Lanyard from "./Lanyard.jsx";
import image0 from "./assets/0.jpg";
import image1 from "./assets/1.jpg";
const photos = [image0, image1];
export default function Index() {
  return (
    <Lanyard
      intro={false}
      frontImage={photos[0]}
      backImage={photos[1]}
      strapColor="#9180ed"
    />
  );
}
