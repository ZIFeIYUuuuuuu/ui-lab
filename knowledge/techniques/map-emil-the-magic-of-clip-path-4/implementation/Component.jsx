import React, { useState } from "react";
import { ImgComparisonSlider } from "@img-comparison-slider/react";
import "./styles.css";

export default function SameCoordinateProof({ avoid = false }) {
  const [percent, setPercent] = useState(50);
  const img = (slot, adjust) => (
    <img
      slot={slot}
      alt={slot === "first" ? "原片" : "灰度印刷校样"}
      src="/grace-hopper.jpg"
      style={{
        width: "100%",
        height: 160,
        display: "block",
        objectFit: "cover",
        objectPosition: avoid && adjust ? "center 80%" : "center 35%",
        filter: adjust ? "grayscale(1) contrast(1.5)" : "none",
      }}
    />
  );
  return (
    <section className="fn-lab">
      <ImgComparisonSlider
        aria-label="肖像裁切分界"
        value={50}
        onSlide={(e) => setPercent(Math.round(e.target.value))}
        style={{ width: "min(100%,420px)" }}
      >
        {img("first", false)}
        {img("second", true)}
      </ImgComparisonSlider>
      <output>裁切分界 {percent}%</output>
    </section>
  );
}
