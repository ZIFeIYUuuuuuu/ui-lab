import React from "react";
"use client";
import { Toolbar as RACToolbar } from "react-aria-components/Toolbar";
import { SeparatorContext } from "react-aria-components/Separator";
import { ToggleButtonGroupContext } from "react-aria-components/ToggleButtonGroup";
import "./Toolbar.css";
export function Toolbar(props) {
  let { orientation = "horizontal" } = props;
  return <ToggleButtonGroupContext.Provider value={{ orientation }}>
      <SeparatorContext.Provider
    value={{ orientation: orientation === "horizontal" ? "vertical" : "horizontal" }}
  >
        <RACToolbar {...props} />
      </SeparatorContext.Provider>
    </ToggleButtonGroupContext.Provider>;
}
