import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-redundant-state.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="切换当前项，移除颜色后再辨认">
      <Specimen avoid={avoid} />
    </section>
  );
}
