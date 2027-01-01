import React from "react";
"use client";
import { ColorPicker } from "../../_shared/react-aria-starter/ColorPicker.jsx";
import { ColorArea } from "../../_shared/react-aria-starter/ColorArea.jsx";
import { ColorSlider } from "../../_shared/react-aria-starter/ColorSlider.jsx";
import { ColorSwatchPicker, ColorSwatchPickerItem } from "../../_shared/react-aria-starter/ColorSwatchPicker.jsx";
export default function Example(){return (<ColorPicker label="Color" defaultValue="#A00">
  <ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" />
  <ColorSlider colorSpace="hsb" channel="hue" />
  <ColorSwatchPicker>
    <ColorSwatchPickerItem color="#A00" />
    <ColorSwatchPickerItem color="#f80" />
    <ColorSwatchPickerItem color="#080" />
    <ColorSwatchPickerItem color="#08f" />
    <ColorSwatchPickerItem color="#008" />
  </ColorSwatchPicker>
</ColorPicker>);}
