import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-fit-content.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="改变容器宽度">
      <Specimen avoid={avoid} />
    </section>
  );
}
