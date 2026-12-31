import React from "react";
"use client";
import { getColorChannels } from "react-aria-components/ColorPicker";
import { ColorPicker } from "../../_shared/react-aria-starter/ColorPicker.jsx";
import { ColorSlider } from "../../_shared/react-aria-starter/ColorSlider.jsx";
import { Select, SelectItem } from "../../_shared/react-aria-starter/Select.jsx";
import { useState } from "react";
function Example() {
  let [space, setSpace] = useState("rgb");
  return <ColorPicker label="Fill color" defaultValue="#184">
      <Select aria-label="Color space" selectedKey={space} onSelectionChange={(s) => setSpace(s)}>
        <SelectItem id="rgb">RGB</SelectItem>
        <SelectItem id="hsl">HSL</SelectItem>
        <SelectItem id="hsb">HSB</SelectItem>
      </Select>
      {getColorChannels(space).map((channel) => <ColorSlider
    key={channel}
    colorSpace={space}
    channel={channel}
  />)}
      <ColorSlider channel="alpha" />
    </ColorPicker>;
}

export default Example;
