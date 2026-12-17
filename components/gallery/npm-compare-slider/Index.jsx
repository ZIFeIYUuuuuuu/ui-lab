import React from "react";
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from "react-compare-slider";
import photo5 from "./assets/1470770841072-f978cf4d019e.jpg";
const images = [photo5];
import "./demo.css";
export default function Demo() {
  return (
    <main>
      <div className="frame">
        <ReactCompareSlider
          style={{ height: "100%" }}
          itemOne={
            <ReactCompareSliderImage
              src={images[0]}
              alt="Monochrome lake"
              style={{ filter: "grayscale(1)" }}
            />
          }
          itemTwo={
            <ReactCompareSliderImage src={images[0]} alt="Lake in color" />
          }
        />
        <small className="tag">Mono</small>
        <small className="tag">Color</small>
      </div>
    </main>
  );
}
