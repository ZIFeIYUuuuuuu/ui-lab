import React from "react";
import Recommended from "../recommended/Demo.jsx";
import Avoid from "../avoid/Demo.jsx";
export default function Comparison() {
  return (
    <div className="comparison-grid">
      <section>
        <h2>推荐实现</h2>
        <Recommended />
      </section>
      <section>
        <h2>反面实现</h2>
        <Avoid />
      </section>
    </div>
  );
}
