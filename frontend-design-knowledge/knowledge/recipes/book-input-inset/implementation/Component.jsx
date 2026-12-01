import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-field-inset.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="改变主题并检查字段状态">
      <Specimen avoid={avoid} />
    </section>
  );
}
