import React from "react";
"use client";
import { parseColor } from "react-aria-components/ColorSlider";
import { ColorSlider } from "../../_shared/react-aria-starter/ColorSlider.jsx";
import { useState } from "react";
function Example() {
  let [currentValue, setCurrentValue] = useState(parseColor("hsl(50, 100%, 50%)"));
  let [finalValue, setFinalValue] = useState(currentValue);
  return <>
      <ColorSlider
    channel="hue"
    value={currentValue}
    onChange={setCurrentValue}
    onChangeEnd={setFinalValue}
  />

      <pre style={{ fontSize: 12 }}>
        onChange value: {currentValue.toString("hex")}{"\n"}
        onChangeEnd value: {finalValue.toString("hex")}
      </pre>
    </>;
}

export default Example;
