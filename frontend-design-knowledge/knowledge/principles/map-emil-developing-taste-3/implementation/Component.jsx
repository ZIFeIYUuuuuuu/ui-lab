import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/map-emil-agents-with-taste-2.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="记录一次实际对照观察">
      <Specimen avoid={avoid} />
    </section>
  );
}
