import React from "react";
"use client";
import {
  ColorWheel as AriaColorWheel,
  ColorWheelTrack
} from "react-aria-components/ColorWheel";
import { ColorThumb } from "./ColorThumb";
import "./ColorWheel.css";
export function ColorWheel(props) {
  return <AriaColorWheel {...props} outerRadius={100} innerRadius={74}>
      <ColorWheelTrack />
      <ColorThumb />
    </AriaColorWheel>;
}
