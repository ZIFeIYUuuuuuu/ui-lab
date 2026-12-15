import React from "react";
import ScrollStack, { ScrollStackItem } from "./ScrollStack.jsx";
import image0 from "./assets/0.jpg";
import image1 from "./assets/1.jpg";
import image2 from "./assets/2.jpg";
import image3 from "./assets/3.jpg";
import image4 from "./assets/4.jpg";
const photos = [image0, image1, image2, image3, image4];
const names = ["Summit", "Mist", "Lake", "Horizon", "Night"];
export default function Index() {
  return (
    <ScrollStack>
      {photos.map((src, i) => (
        <ScrollStackItem
          key={src}
          style={{
            height: "62vh",
            color: "white",
            fontSize: "2rem",
            background:
              "linear-gradient(#0007,transparent),url(" +
              src +
              ") center/cover",
          }}
        >
          {names[i]}
        </ScrollStackItem>
      ))}
    </ScrollStack>
  );
}
