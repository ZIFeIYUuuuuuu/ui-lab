import React from "react";
import "./styles.css";
import Recommended from "../../../patterns/adaptive-popover/examples/recommended/Demo.jsx";
import Avoid from "../../../patterns/adaptive-popover/examples/avoid/Demo.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="靠近边界打开浮层">
      {avoid ? <Avoid /> : <Recommended />}
    </section>
  );
}
