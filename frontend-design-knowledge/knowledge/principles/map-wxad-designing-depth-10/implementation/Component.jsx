import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-wxad-designing-depth-10.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="切换两组数据">
      <Specimen avoid={avoid} />
    </section>
  );
}
