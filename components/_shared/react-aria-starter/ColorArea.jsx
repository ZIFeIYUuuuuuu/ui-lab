import React from "react";
"use client";
import { ColorArea as AriaColorArea } from "react-aria-components/ColorArea";
import { ColorThumb } from "./ColorThumb";
import "./ColorArea.css";
export function ColorArea(props) {
  return <AriaColorArea {...props}>
      <ColorThumb />
    </AriaColorArea>;
}
