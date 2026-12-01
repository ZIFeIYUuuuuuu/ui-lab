import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-light-direction.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="抬起或放下印章">
      <Specimen avoid={avoid} />
    </section>
  );
}
