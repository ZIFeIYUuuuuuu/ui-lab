import React from "react";
import InfiniteMenu from "./InfiniteMenu.jsx";
import image0 from "./assets/0.jpg";
import image1 from "./assets/1.jpg";
import image2 from "./assets/2.jpg";
import image3 from "./assets/3.jpg";
import image4 from "./assets/4.jpg";
const photos = [image0, image1, image2, image3, image4];
const names = ["Summit", "Mist", "Lake", "Horizon", "Night"];
export default function Index() {
  return (
    <InfiniteMenu
      items={photos.map((image, i) => ({ image, title: names[i] }))}
      grayscale={false}
      count={64}
    />
  );
}
