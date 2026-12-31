import React from "react";
"use client";
import { Meter as AriaMeter } from "react-aria-components/Meter";
import { Label } from "./Form";
import "./Meter.css";
export function Meter({ label, ...props }) {
  return <AriaMeter {...props}>
      {({ percentage, valueText }) => <>
          <Label>{label}</Label>
          <span className="value">{valueText}</span>
          <div className="track inset">
            <div
    className="fill"
    style={{
      width: percentage + "%",
      "--fill-color": percentage < 70 ? "var(--green)" : percentage < 90 ? "var(--orange)" : "var(--red)"
    }}
  />
          </div>
        </>}
    </AriaMeter>;
}
