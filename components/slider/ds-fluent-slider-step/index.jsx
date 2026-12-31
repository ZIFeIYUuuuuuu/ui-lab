import React from "react";
import { useId } from "@fluentui/react-utilities";
import { Label } from "@fluentui/react-label";
import { Slider } from "@fluentui/react-slider";
export const Step = () => {
  const id = useId();
  return <>
      <Label htmlFor={id}>Step Example</Label>
      <Slider defaultValue={6} step={3} min={0} max={12} id={id} />
    </>;
};

export default Step;
