import React from "react";
import { mountReactDemo } from "../../_shared/mount-react.jsx";
import "../../_shared/tailwind-stage.css";
import {
  ImageComparison,
  ImageComparisonImage,
  ImageComparisonSlider,
} from "./image-comparison.tsx";
import { ChevronsLeftRight } from "lucide-react";
const photos = [
  new URL("./assets/1500530855697-b586d89ba3ee.jpg", import.meta.url).href,
];
window.React = React;
function Demo() {
  return (
    <ImageComparison
      enableHover
      className="h-[min(74vh,350px)] w-[min(86vw,560px)] rounded-2xl"
    >
      <ImageComparisonImage
        position="left"
        src={photos[0]}
        className="grayscale"
        alt="Monochrome"
      />
      <ImageComparisonImage position="right" src={photos[0]} alt="Original" />
      <ImageComparisonSlider className="grid w-0.5 place-items-center bg-white">
        <ChevronsLeftRight
          className="absolute rounded-full bg-white p-1"
          size={30}
        />
      </ImageComparisonSlider>
    </ImageComparison>
  );
}
mountReactDemo(Demo);
