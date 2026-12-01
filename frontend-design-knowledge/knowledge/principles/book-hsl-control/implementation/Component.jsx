import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-colored-bg.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="改变主色并测量实际文字对比">
      <Specimen avoid={avoid} />
    </section>
  );
}
