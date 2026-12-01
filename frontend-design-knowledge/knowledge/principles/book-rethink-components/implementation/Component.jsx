import React, { useState, useId } from "react";
import "./styles.css";

export default function Component({ avoid = false }) {
  const group = useId(),
    [item, setItem] = useState(0),
    options = [
      ["骑马钉", "适合薄册"],
      ["线装", "可平摊阅读"],
    ];
  return (
    <section className="fn-lab" aria-label="选择装订工艺">
      <fieldset>
        <legend>装订工艺</legend>
        {options.map(([name, detail], i) => (
          <label
            className="fn-paper"
            key={name}
            style={{ display: "block", marginBlock: 6 }}
          >
            <input
              type="radio"
              name={group}
              checked={item === i}
              onChange={() => setItem(i)}
            />{" "}
            {name}
            {!avoid && <small> · {detail}</small>}
          </label>
        ))}
        {avoid &&
          options.map(([name, detail]) => (
            <small key={name}>
              {name}：{detail}　
            </small>
          ))}
      </fieldset>
      <output>已选 {options[item][0]}</output>
    </section>
  );
}
