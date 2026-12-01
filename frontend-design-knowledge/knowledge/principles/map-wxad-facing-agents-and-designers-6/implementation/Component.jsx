import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-wxad-facing-agents-and-designers-6.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="选择对象，再改变排列">
      <Specimen avoid={avoid} />
    </section>
  );
}
