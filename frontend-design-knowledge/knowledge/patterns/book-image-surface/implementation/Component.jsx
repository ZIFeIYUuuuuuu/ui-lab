import React from "react";
import "./styles.css";
import Specimen from "../../../shared/fieldnotes/book-image-contrast.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="改变裁切位置，或选择本地图片">
      <Specimen avoid={avoid} />
    </section>
  );
}
