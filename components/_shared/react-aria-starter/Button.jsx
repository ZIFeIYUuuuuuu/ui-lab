import React from "react";
"use client";
import {
  Button as RACButton
} from "react-aria-components/Button";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import { ProgressCircle } from "./ProgressCircle";
import "./Button.css";
export function Button(props) {
  return <RACButton
    {...props}
    className="react-aria-Button button-base"
    data-variant={props.variant || "primary"}
  >
      {composeRenderProps(props.children, (children, { isPending }) => <>
          {!isPending && children}
          {isPending && <ProgressCircle aria-label="Saving..." isIndeterminate />}
        </>)}
    </RACButton>;
}
