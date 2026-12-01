import React from "react";
import "./styles.css";
import Recommended from "../../frequent-actions/examples/recommended/Demo.jsx";
import Avoid from "../../frequent-actions/examples/avoid/Demo.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="重复操作高频入口">
      {avoid ? <Avoid /> : <Recommended />}
    </section>
  );
}
