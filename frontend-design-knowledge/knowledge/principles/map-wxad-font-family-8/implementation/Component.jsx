import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-wxad-font-family-8.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="切换宿主字体">
      <Specimen avoid={avoid} />
    </section>
  );
}
