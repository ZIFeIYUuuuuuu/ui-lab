import React from "react";
import StaggeredMenu from "./StaggeredMenu.jsx";
import image0 from "./assets/0.jpg";
const photos = [image0];
export default function Index() {
  return (
    <StaggeredMenu
      openMenuButtonColor="#18181b"
      logoUrl={photos[0]}
      items={["Home", "Studio", "Work"].map((label) => ({
        label,
        ariaLabel: label,
        link: "#" + label,
      }))}
      displaySocials={false}
    />
  );
}
