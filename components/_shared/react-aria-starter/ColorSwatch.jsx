import React from "react";
"use client";
import {
  ColorSwatch as AriaColorSwatch
} from "react-aria-components/ColorSwatch";
import "./ColorSwatch.css";
export function ColorSwatch(props) {
  return <AriaColorSwatch
    {...props}
    style={({ color }) => ({
      background: `linear-gradient(${color}, ${color}),
          repeating-conic-gradient(#CCC 0% 25%, white 0% 50%) 50% / 16px 16px`
    })}
  />;
}
