import React from "react";
"use client";
import { ToggleButtonGroup, ToggleButton, SelectionIndicator } from "react-aria-components/ToggleButtonGroup";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import "../../_shared/react-aria-starter/SegmentedControl.css";
function SegmentedControlItem(props) {
  return <ToggleButton {...props} className="segmented-control-item">

      {composeRenderProps(props.children, (children) => <>
        <SelectionIndicator className="react-aria-SelectionIndicator button-base" data-selected />
        <span>{children}</span>
      </>)}

    </ToggleButton>;
}
export default function Example(){return (<ToggleButtonGroup
  className="segmented-control button-base"
  data-variant="secondary"
  aria-label="Time period"
  defaultSelectedKeys={["day"]}
  disallowEmptySelection
>
  <SegmentedControlItem id="day">Day</SegmentedControlItem>
  <SegmentedControlItem id="week">Week</SegmentedControlItem>
  <SegmentedControlItem id="month">Month</SegmentedControlItem>
  <SegmentedControlItem id="year">Year</SegmentedControlItem>
</ToggleButtonGroup>);}
