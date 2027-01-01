import React from "react";
"use client";
import { ColorField } from "../../_shared/react-aria-starter/ColorField.jsx";
import { parseColor } from "react-aria-components/ColorField";
import { useState } from "react";
function Example() {
  let [color, setColor] = useState(parseColor("#7f007f"));
  return <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <ColorField
    label="Hue"
    value={color}
    onChange={setColor}
    colorSpace="hsl"
    channel="hue"
  />

      <ColorField
    label="Saturation"
    value={color}
    onChange={setColor}
    colorSpace="hsl"
    channel="saturation"
  />
      <ColorField
    label="Lightness"
    value={color}
    onChange={setColor}
    colorSpace="hsl"
    channel="lightness"
  />
      <pre style={{ fontSize: 12 }}>Current value: {color?.toString("hex")}</pre>
    </div>;
}

export default Example;
