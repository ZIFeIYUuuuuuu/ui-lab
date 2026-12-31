import React from "react";
"use client";
import { parseColor } from "react-aria-components/ColorArea";
import { ColorArea } from "../../_shared/react-aria-starter/ColorArea.jsx";
import { useState } from "react";
function Example() {
  let [currentValue, setCurrentValue] = useState(parseColor("#9B80FF"));
  let [finalValue, setFinalValue] = useState(currentValue);
  return <>
      <ColorArea
    xChannel="red"
    yChannel="green"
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
