import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-palette-families.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="切换色板角色并检查实际控件">
      <Specimen avoid={avoid} />
    </section>
  );
}
