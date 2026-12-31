import React from "react";
"use client";
import {
  ColorSlider as AriaColorSlider,
  SliderOutput,
  SliderTrack
} from "react-aria-components/ColorSlider";
import { Label } from "./Form";
import { ColorThumb } from "./ColorThumb";
import "./ColorSlider.css";
export function ColorSlider({ label, ...props }) {
  return <AriaColorSlider {...props}>
      <Label>{label}</Label>
      <SliderOutput />
      <SliderTrack
    style={({ defaultStyle }) => ({
      background: `${defaultStyle.background},
            repeating-conic-gradient(#CCC 0% 25%, white 0% 50%) 50% / 16px 16px`
    })}
  >
        <ColorThumb />
      </SliderTrack>
    </AriaColorSlider>;
}
