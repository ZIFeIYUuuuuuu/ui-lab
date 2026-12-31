import React from "react";
import { Label } from "@fluentui/react-label";
import { useId } from "@fluentui/react-utilities";
import { RangeSlider } from "@fluentui/react-range-slider-preview";
export const Step = () => {
  const labelId = useId("rangeslider-step-label-");
  return <>
      <Label id={labelId}>Step Example</Label>
      <RangeSlider
    aria-labelledby={labelId}
    step={5}
    min={0}
    max={50}
    defaultValue={{ start: 10, end: 40 }}
    startInput={{ "aria-label": "Minimum" }}
    endInput={{ "aria-label": "Maximum" }}
  />
    </>;
};

export default Step;
