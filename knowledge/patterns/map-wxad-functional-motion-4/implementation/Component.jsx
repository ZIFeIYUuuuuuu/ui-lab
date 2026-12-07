import React, { useEffect, useRef, useState } from "react";
import $ from "jquery";
import "ion-rangeslider";
import "ion-rangeslider/css/ion.rangeSlider.min.css";
import "./styles.css";
export default function PriceBand({ avoid = false }) {
  const field = useRef(null),
    [span, write] = useState("38–65 元");
  useEffect(() => {
    const input = $(field.current);
    input.ionRangeSlider({
      type: "double",
      skin: "round",
      min: 0,
      max: 100,
      from: 38,
      to: 65,
      keyboard: true,
      grid: true,
      postfix: "元",
      onChange: (r) => write(r.from + "–" + r.to + " 元"),
    });
    return () => input.data("ionRangeSlider")?.destroy();
  }, []);
  return (
    <section className={"fn-lab" + (avoid ? " price-overlap" : "")}>
      <h3>零售价格区间</h3>
      <label>
        目标标价
        <input ref={field} aria-label="目标价格范围" />
      </label>
      <output>{span}</output>
    </section>
  );
}
