import React from "react";
import FlyingPosters from "./FlyingPosters.jsx";
import image0 from "./assets/0.jpg";
import image1 from "./assets/1.jpg";
import image2 from "./assets/2.jpg";
import image3 from "./assets/3.jpg";
import image4 from "./assets/4.jpg";
const photos = [image0, image1, image2, image3, image4];
export default function Index() {
  return (
    <FlyingPosters
      items={photos}
      planeWidth={220}
      planeHeight={160}
      gap={28}
      radius={12}
    />
  );
}
