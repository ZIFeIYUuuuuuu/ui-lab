import React from "react";
import { useState } from "react";
import { NumberInput } from "@patternfly/react-core/dist/esm/components/NumberInput/NumberInput.js";
export const NumberInputCustomStepAndThreshold = () => {
  const [value, setValue] = useState(90);
  const minValue = 90;
  const maxValue = 100;
  const step = 3;
  const normalizeBetween = (value2, min, max) => {
    if (min !== void 0 && max !== void 0) {
      return Math.max(Math.min(value2, max), min);
    } else if (value2 <= min) {
      return min;
    } else if (value2 >= max) {
      return max;
    }
    return value2;
  };
  const stepper = (stepValue) => {
    setValue((value || 0) + stepValue);
  };
  const onChange = (event) => {
    const value2 = event.target.value;
    setValue(value2 === "" ? value2 : +value2);
  };
  const onBlur = (event) => {
    const target = event.target;
    const newValue = normalizeBetween(isNaN(+target.value) ? 0 : Number(target.value), minValue, maxValue);
    setValue(newValue);
  };
  return <NumberInput
    value={value}
    min={minValue}
    max={maxValue}
    onMinus={() => stepper(-step)}
    onChange={onChange}
    onBlur={onBlur}
    onPlus={() => stepper(step)}
    inputName="input"
    inputAriaLabel="number input"
    minusBtnAriaLabel="minus"
    plusBtnAriaLabel="plus"
  />;
};

export default NumberInputCustomStepAndThreshold;
