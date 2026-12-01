import React from "react";
import "./styles.css";
import Recommended from "../../../patterns/floating-drawer/examples/recommended/Demo.jsx";
import Avoid from "../../../patterns/floating-drawer/examples/avoid/Demo.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="打开分层抽屉">
      {avoid ? <Avoid /> : <Recommended />}
    </section>
  );
}
