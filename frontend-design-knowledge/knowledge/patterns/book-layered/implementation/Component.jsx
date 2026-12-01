import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-overlap.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="展开跨区卡片">
      <Specimen avoid={avoid} />
    </section>
  );
}
