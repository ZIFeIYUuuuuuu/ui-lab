import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-wxad-trail-3.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="移动指针或以方向键移动">
      <Specimen avoid={avoid} />
    </section>
  );
}
