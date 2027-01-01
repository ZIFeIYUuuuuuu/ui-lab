import React from "react";
import { useId } from "@fluentui/react-utilities";
import { Label } from "@fluentui/react-label";
import { Slider } from "@fluentui/react-slider";
export const Default = () => {
  const id = useId();
  return <>
      <Label htmlFor={id}>Basic Example</Label>
      <Slider defaultValue={20} id={id} />
    </>;
};

export default Default;
