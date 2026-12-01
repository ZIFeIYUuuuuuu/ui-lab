import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-wxad-functional-motion-3.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="切换相邻工具">
      <Specimen avoid={avoid} />
    </section>
  );
}
