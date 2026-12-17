import React from "react";
import { createRoot } from "react-dom/client";
import * as C from "./feature-carousel";
import "./demo.css";

function Demo() {
  return (
    <div className="grid place-items-center [&>*]:max-w-full">
      <C.FeatureCarousel
        title="Field notes"
        description="A photographic journey"
        step1img1Class="left-0 top-4 w-[52%] rounded-2xl shadow-xl"
        step1img2Class="left-[34%] top-24 w-[54%] rounded-2xl shadow-xl"
        step2img1Class="left-0 top-12 w-[55%] rounded-2xl shadow-xl"
        step2img2Class="left-[44%] top-2 w-[44%] rounded-2xl shadow-xl"
        image={{
          alt: "Mountain landscapes",
          step1light1: "./assets/4.jpg",
          step1light2: "./assets/5.jpg",
          step2light1: "./assets/6.jpg",
          step2light2: "./assets/7.jpg",
          step3light: "./assets/5.jpg",
          step4light: "./assets/4.jpg",
        }}
      />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
