import * as React from "react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Label } from "@fluentui/react-label";
import { Slider } from "@fluentui/react-slider";
export const Controlled = () => {
  const id = useId();
  const [sliderValue, setSliderValue] = React.useState(160);
  const onSliderChange = (_, data) => setSliderValue(data.value);
  const resetSlider = () => setSliderValue(0);
  return <>
      <Label htmlFor={id}>Control Slider [ Current Value: {sliderValue} ]</Label>
      <Slider
    aria-valuetext={`Value is ${sliderValue}`}
    value={sliderValue}
    min={20}
    max={200}
    onChange={onSliderChange}
    id={id}
  />
      <Button onClick={resetSlider}>Reset</Button>
    </>;
};

export default Controlled;
