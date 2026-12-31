import React from "react";
"use client";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import {
  ToggleButton as RACToggleButton
} from "react-aria-components/ToggleButton";
import "./ToggleButton.css";
export function ToggleButton(props) {
  return <RACToggleButton
    {...props}
    className="react-aria-ToggleButton button-base"
    data-variant={props.variant || "primary"}
  >
      {composeRenderProps(props.children, (children) => <span>{children}</span>)}
    </RACToggleButton>;
}
