import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-importance.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="切换编辑与确认阶段">
      <Specimen avoid={avoid} />
    </section>
  );
}
