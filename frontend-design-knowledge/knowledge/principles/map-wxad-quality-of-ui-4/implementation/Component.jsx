import React from "react";
import "./styles.css";
import Recommended from "../../../interactions/hover-fill/examples/recommended/Demo.jsx";
import Avoid from "../../../interactions/hover-fill/examples/avoid/Demo.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="连续经过同组按钮">
      {avoid ? <Avoid /> : <Recommended />}
    </section>
  );
}
