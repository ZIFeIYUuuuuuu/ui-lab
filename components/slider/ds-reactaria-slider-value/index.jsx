import React from "react";
"use client";
import { Slider } from "../../_shared/react-aria-starter/Slider.jsx";
import { useState } from "react";
function Example() {
  let [currentValue, setCurrentValue] = useState(25);
  let [finalValue, setFinalValue] = useState(currentValue);
  return <>
      <Slider
    label="Cookies to buy"
    value={currentValue}
    onChange={setCurrentValue}
    onChangeEnd={setFinalValue}
  />

      <pre style={{ fontSize: 12 }}>
        onChange value: {currentValue}{"\n"}
        onChangeEnd value: {finalValue}
      </pre>
    </>;
}

export default Example;
