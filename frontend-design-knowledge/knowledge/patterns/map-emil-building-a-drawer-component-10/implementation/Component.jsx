import React from "react";
import "./styles.css";
import Recommended from "../../../interactions/drawer-dismiss/examples/recommended/Demo.jsx";
import Avoid from "../../../interactions/drawer-dismiss/examples/avoid/Demo.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="拖动并停靠抽屉">
      {avoid ? <Avoid /> : <Recommended />}
    </section>
  );
}
