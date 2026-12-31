import React from "react";
"use client";
import { ColorField } from "../../_shared/react-aria-starter/ColorField.jsx";
import { parseColor } from "react-aria-components/ColorField";
import { useState } from "react";
function Example() {
  let [value, setValue] = useState(parseColor("#e73623"));
  return <div>
      <ColorField
    label="Primary color"
    placeholder="Enter a color"
    value={value}
    onChange={setValue}
  />
      <pre style={{ fontSize: 12 }}>Current value: {value?.toString("hex")}</pre>
    </div>;
}

export default Example;
