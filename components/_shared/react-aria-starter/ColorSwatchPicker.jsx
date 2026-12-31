import React from "react";
"use client";
import {
  ColorSwatchPicker as AriaColorSwatchPicker,
  ColorSwatchPickerItem as AriaColorSwatchPickerItem
} from "react-aria-components/ColorSwatchPicker";
import { ColorSwatch } from "./ColorSwatch";
import "./ColorSwatchPicker.css";
export function ColorSwatchPicker({ children, ...props }) {
  return <AriaColorSwatchPicker {...props}>{children}</AriaColorSwatchPicker>;
}
export function ColorSwatchPickerItem(props) {
  return <AriaColorSwatchPickerItem {...props}>
      <ColorSwatch />
    </AriaColorSwatchPickerItem>;
}
