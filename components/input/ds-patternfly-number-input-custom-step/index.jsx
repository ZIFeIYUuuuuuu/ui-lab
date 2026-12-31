import React from "react";
import { useState } from "react";
import { NumberInput } from "@patternfly/react-core/dist/esm/components/NumberInput/NumberInput.js";
export const NumberInputCustomStep = () => {
  const [value, setValue] = useState(90);
  const step = 3;
  const stepper = (stepValue) => {
    setValue((value || 0) + stepValue);
  };
  const onChange = (event) => {
    const value2 = event.target.value;
    setValue(value2 === "" ? value2 : +value2);
  };
  return <NumberInput
    value={value}
    onMinus={() => stepper(-step)}
    onChange={onChange}
    onPlus={() => stepper(step)}
    inputName="input"
    inputAriaLabel="number input"
    minusBtnAriaLabel="minus"
    plusBtnAriaLabel="plus"
  />;
};

export default NumberInputCustomStep;
