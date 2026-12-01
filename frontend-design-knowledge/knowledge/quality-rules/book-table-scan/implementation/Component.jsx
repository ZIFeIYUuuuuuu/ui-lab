import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-readable-alignment.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="按印量排序并比较数字">
      <Specimen avoid={avoid} />
    </section>
  );
}
