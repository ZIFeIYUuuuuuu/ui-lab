import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-wxad-functional-motion-5.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="按下、移出和激活投票按钮">
      <Specimen avoid={avoid} />
    </section>
  );
}
