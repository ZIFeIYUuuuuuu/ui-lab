import React from "react";
"use client";
import {
  ProgressBar as AriaProgressBar
} from "react-aria-components/ProgressBar";
import { Label } from "./Form";
import "./ProgressBar.css";
export function ProgressBar({ label, ...props }) {
  return <AriaProgressBar {...props}>
      {({ percentage, valueText, isIndeterminate }) => <>
          <Label>{label}</Label>
          <span className="value">{valueText}</span>
          <div className="track inset">
            <div
    className="fill"
    style={{ "--percent": (isIndeterminate ? 100 : percentage) + "%" }}
  />
          </div>
        </>}
    </AriaProgressBar>;
}
