import React from "react";
import Masonry from "./Masonry.jsx";
import image0 from "./assets/0.jpg";
import image1 from "./assets/1.jpg";
import image2 from "./assets/2.jpg";
import image3 from "./assets/3.jpg";
import image4 from "./assets/4.jpg";
const photos = [image0, image1, image2, image3, image4];
const names = ["Summit", "Mist", "Lake", "Horizon", "Night"];
export default function Index() {
  return (
    <div style={{ width: "min(90vw, 90vh)", height: "auto" }}>
      <Masonry
        items={photos.map((img, i) => ({
          img,
          id: i + 1,
          title: names[i],
          width: 300,
          height: [250, 330, 240, 230, 300][i],
        }))}
        columns={3}
        gap={8}
      />
    </div>
  );
}
