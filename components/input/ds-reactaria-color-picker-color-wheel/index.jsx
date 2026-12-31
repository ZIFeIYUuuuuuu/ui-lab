import React from "react";
"use client";
import { ColorPicker } from "../../_shared/react-aria-starter/ColorPicker.jsx";
import { ColorWheel } from "../../_shared/react-aria-starter/ColorWheel.jsx";
import { ColorArea } from "../../_shared/react-aria-starter/ColorArea.jsx";
export default function Example(){return (<ColorPicker label="Stroke color" defaultValue="#345">
  <ColorWheel />
  <ColorArea
  colorSpace="hsb"
  xChannel="saturation"
  yChannel="brightness"
  style={{
    width: "100px",
    height: "100px",
    position: "absolute",
    top: "calc(50% - 50px)",
    left: "calc(50% - 50px)"
  }}
/>
</ColorPicker>);}
