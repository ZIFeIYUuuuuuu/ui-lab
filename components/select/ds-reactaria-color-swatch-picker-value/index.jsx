import React from "react";
"use client";
import { ColorSwatchPicker, ColorSwatchPickerItem } from "../../_shared/react-aria-starter/ColorSwatchPicker.jsx";
import { parseColor } from "react-aria-components/ColorSwatchPicker";
import { useState } from "react";
function Example() {
  let [value, setValue] = useState(parseColor("#A00"));
  return <>

      <ColorSwatchPicker value={value} onChange={setValue}>

        <ColorSwatchPickerItem color="#A00" />
        <ColorSwatchPickerItem color="#f80" />
        <ColorSwatchPickerItem color="#080" />
        <ColorSwatchPickerItem color="#08f" />
        <ColorSwatchPickerItem color="#088" />
        <ColorSwatchPickerItem color="#008" />
      </ColorSwatchPicker>
      <pre style={{ fontSize: 12 }}>Selected color: {value.toString("rgb")}</pre>
    </>;
}

export default Example;
