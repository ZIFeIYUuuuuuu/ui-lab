import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-enrich-defaults.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="选择校对项目">
      <Specimen avoid={avoid} />
    </section>
  );
}
