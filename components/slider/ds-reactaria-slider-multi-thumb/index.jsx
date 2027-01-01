import React from "react";
"use client";
import { Slider } from "../../_shared/react-aria-starter/Slider.jsx";
export default function Example(){return (<Slider
  label="Range"
  defaultValue={[30, 60]}
  thumbLabels={["start", "end"]}
/>);}
