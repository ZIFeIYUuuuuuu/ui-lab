import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-feature-first.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="创建第一份本地校样，再搜索">
      <Specimen avoid={avoid} />
    </section>
  );
}
