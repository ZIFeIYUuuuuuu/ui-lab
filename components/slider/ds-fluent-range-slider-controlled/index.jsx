import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Label } from "@fluentui/react-label";
import { useId } from "@fluentui/react-utilities";
import { RangeSlider } from "@fluentui/react-range-slider-preview";
const initialValue = { start: 25, end: 75 };
export const Controlled = () => {
  const labelId = useId("rangeslider-controlled-label-");
  const [value, setValue] = React.useState(initialValue);
  const onChange = (_, data) => setValue(data.value);
  const reset = () => setValue({ ...initialValue });
  return <>
      <Label id={labelId}>
        Controlled Range Slider [ Start: {value.start} / End: {value.end} ]
      </Label>
      <RangeSlider
    aria-labelledby={labelId}
    min={0}
    max={100}
    value={value}
    onChange={onChange}
    startInput={{ "aria-label": "Minimum" }}
    endInput={{ "aria-label": "Maximum" }}
  />
      <Button onClick={reset}>Reset</Button>
    </>;
};

export default Controlled;
