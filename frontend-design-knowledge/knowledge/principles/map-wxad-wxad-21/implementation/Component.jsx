import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-wxad-wxad-21.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="放大或缩回同一张肖像">
      <Specimen avoid={avoid} />
    </section>
  );
}
