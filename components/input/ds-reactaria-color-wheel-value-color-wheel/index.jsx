import React from "react";
"use client";
import { parseColor } from "react-aria-components/ColorWheel";
import { ColorWheel } from "../../_shared/react-aria-starter/ColorWheel.jsx";
import { useState } from "react";
function Example() {
  let [currentValue, setCurrentValue] = useState(parseColor("hsl(50, 100%, 50%)"));
  let [finalValue, setFinalValue] = useState(currentValue);
  return <>
      <ColorWheel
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
