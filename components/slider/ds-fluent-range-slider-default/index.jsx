import React from "react";
import { Label } from "@fluentui/react-label";
import { useId } from "@fluentui/react-utilities";
import { RangeSlider } from "@fluentui/react-range-slider-preview";
export const Default = () => {
  const labelId = useId("rangeslider-label-");
  return <>
      <Label id={labelId}>Price range</Label>
      <RangeSlider
    aria-labelledby={labelId}
    defaultValue={{ start: 20, end: 80 }}
    startInput={{ "aria-label": "Minimum price" }}
    endInput={{ "aria-label": "Maximum price" }}
  />
    </>;
};

export default Default;
