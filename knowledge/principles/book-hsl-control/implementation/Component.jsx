import React from "react";
import { ColorCoordinates } from "../../../shared/quality-book/Color.jsx";
import "./styles.css";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="一次只移动一个颜色坐标">
      <ColorCoordinates avoid={avoid} />
    </section>
  );
}
