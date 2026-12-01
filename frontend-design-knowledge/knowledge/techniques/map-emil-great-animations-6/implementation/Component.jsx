import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-wxad-scroll-mock-6.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="滚动长列表并记录帧间隔">
      <Specimen avoid={avoid} />
    </section>
  );
}
