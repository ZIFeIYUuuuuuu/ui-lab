import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-start-spacious.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="调整密度并填写字段">
      <Specimen avoid={avoid} />
    </section>
  );
}
