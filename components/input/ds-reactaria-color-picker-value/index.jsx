import React from "react";
"use client";
import { parseColor } from "react-aria-components/ColorPicker";
import { ColorPicker } from "../../_shared/react-aria-starter/ColorPicker.jsx";
import { useState } from "react";
function Example() {
  let [value, setValue] = useState(parseColor("hsl(50, 100%, 50%)"));
  return <>
      <ColorPicker
    label="Color"
    value={value}
    onChange={setValue}
  />

      <pre style={{ fontSize: 12 }}>Selected color: {value.toString("hsl")}</pre>
    </>;
}

export default Example;
