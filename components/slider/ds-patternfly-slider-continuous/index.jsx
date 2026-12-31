import React from "react";
import { useState } from "react";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { Slider } from "@patternfly/react-core/dist/esm/components/Slider/Slider.js";
import { Content } from "@patternfly/react-core/dist/esm/components/Content/Content.js";
export const SliderContinuous = () => {
  const [hasTooltipOverThumb, setHasTooltipOverThumb] = useState(false);
  const [value, setValue] = useState(50);
  const [valueCustom, setValueCustom] = useState(50);
  return <>
      <Checkbox
    id="thumb-has-tooltip"
    label="hasTooltipOverThumb"
    isChecked={hasTooltipOverThumb}
    onChange={(_event, checked) => setHasTooltipOverThumb(checked)}
    style={{ marginBottom: 20 }}
  />
      <Content component="h3">Slider Value is: {value}</Content>
      <Slider
    hasTooltipOverThumb={hasTooltipOverThumb}
    value={value}
    onChange={(_event, value2) => setValue(value2)}
  />
      <br />
      <Content component="h3">Slider value is: {valueCustom}</Content>
      <Slider
    onChange={(_event, value2) => setValueCustom(value2)}
    value={valueCustom}
    areCustomStepsContinuous
    hasTooltipOverThumb={hasTooltipOverThumb}
    customSteps={[
      { value: 0, label: "0%" },
      { value: 100, label: "100%" }
    ]}
  />
    </>;
};

export default SliderContinuous;
