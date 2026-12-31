import React from "react";
"use client";
import { getColorChannels } from "react-aria-components/ColorPicker";
import { ColorPicker } from "../../_shared/react-aria-starter/ColorPicker.jsx";
import { ColorArea } from "../../_shared/react-aria-starter/ColorArea.jsx";
import { ColorSlider } from "../../_shared/react-aria-starter/ColorSlider.jsx";
import { Select, SelectItem } from "../../_shared/react-aria-starter/Select.jsx";
import { ColorField } from "../../_shared/react-aria-starter/ColorField.jsx";
import { useState } from "react";
function Example() {
  let [space, setSpace] = useState("rgb");
  return <ColorPicker label="Color" defaultValue="#f80">
      <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" />
      <ColorSlider colorSpace="hsb" channel="hue" />
      <Select aria-label="Color space" selectedKey={space} onSelectionChange={(s) => setSpace(s)}>
        <SelectItem id="rgb">RGB</SelectItem>
        <SelectItem id="hsl">HSL</SelectItem>
        <SelectItem id="hsb">HSB</SelectItem>
      </Select>
      <div style={{ display: "flex", gap: 4, width: 192 }}>
        {getColorChannels(space).map((channel) => <ColorField
    key={channel}
    colorSpace={space}
    channel={channel}
    style={{ flex: 1 }}
  />)}
      </div>
    </ColorPicker>;
}

export default Example;
