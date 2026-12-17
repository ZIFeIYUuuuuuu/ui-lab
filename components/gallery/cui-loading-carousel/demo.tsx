import React from "react";
import { createRoot } from "react-dom/client";
import * as C from "./loading-carousel";
import "./demo.css";

const tips = [
  "Follow the shoreline",
  "Frame the summit",
  "Look for layers of mist",
].map((text, i) => ({ text, image: "./assets/" + (4 + i) + ".jpg" }));
function Demo() {
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.LoadingCarousel tips={tips} showNavigation backgroundGradient />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
