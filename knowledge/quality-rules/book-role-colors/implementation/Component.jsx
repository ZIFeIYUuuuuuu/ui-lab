import React from "react";
import { PaletteStateReview } from "../../../shared/quality-book/ColorState.jsx";
import "./styles.css";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="逐行核对状态的语义色及无色线索">
      <PaletteStateReview avoid={avoid} />
    </section>
  );
}
