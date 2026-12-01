import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-wxad-interactive-design-in-ai-13.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="在途中反向切换">
      <Specimen avoid={avoid} />
    </section>
  );
}
