import React from "react";
import { useState } from "react";
import { Slider } from "@patternfly/react-core/dist/esm/components/Slider/Slider.js";
export const SliderCustomTooltip = () => {
  const [value, setValue] = useState(50);
  const steps = [
    { value: 0, label: "0" },
    { value: 12.5, label: "1", isLabelHidden: true },
    { value: 25, label: "2" },
    { value: 37.5, label: "3", isLabelHidden: true },
    { value: 50, label: "4" },
    { value: 62.5, label: "5", isLabelHidden: true },
    { value: 75, label: "6" },
    { value: 87.5, label: "7", isLabelHidden: true },
    { value: 100, label: "8" }
  ];
  const displayValue = () => {
    const step = steps.find((step2) => step2.value === value);
    return step ? step.label : 0;
  };
  const customTooltipContent = () => <div>Custom tooltip content for step: {displayValue()}</div>;
  return <Slider
    hasTooltipOverThumb
    tooltipContent={customTooltipContent()}
    value={value}
    onChange={(_event, value2) => setValue(value2)}
    customSteps={steps}
  />;
};

export default SliderCustomTooltip;
