import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/compact-action-card.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="收窄卡片并执行归档">
      <Specimen avoid={avoid} />
    </section>
  );
}
