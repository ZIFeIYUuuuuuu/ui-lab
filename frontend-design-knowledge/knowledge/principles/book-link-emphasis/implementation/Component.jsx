import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-type-scale.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="改变阅读宽度与字号">
      <Specimen avoid={avoid} />
    </section>
  );
}
