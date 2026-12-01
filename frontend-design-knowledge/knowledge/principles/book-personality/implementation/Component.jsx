import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-defer-detail.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="选择设计尺度">
      <Specimen avoid={avoid} />
    </section>
  );
}
