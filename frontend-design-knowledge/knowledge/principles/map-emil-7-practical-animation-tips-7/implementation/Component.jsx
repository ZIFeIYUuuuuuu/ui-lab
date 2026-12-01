import React from "react";
import "./styles.css";
import Recommended from "../../executable-design-judgment/examples/recommended/Demo.jsx";
import Avoid from "../../executable-design-judgment/examples/avoid/Demo.jsx";

export default function Component({ avoid = false }) {
  return (
    <section className="fn-lab" aria-label="改变使用频率和对象条件">
      {avoid ? <Avoid /> : <Recommended />}
    </section>
  );
}
