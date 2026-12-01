import React from "react";
import "./styles.css";
import Recommended from "../../direct-drawer-transform/examples/recommended/Demo.jsx";
import Avoid from "../../direct-drawer-transform/examples/avoid/Demo.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="打开面板并拖动把手">
      {avoid ? <Avoid /> : <Recommended />}
    </section>
  );
}
