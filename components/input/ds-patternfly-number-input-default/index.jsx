import React from "react";
import { useState } from "react";
import { NumberInput } from "@patternfly/react-core/dist/esm/components/NumberInput/NumberInput.js";
export const NumberInputDefault = () => {
  const [value, setValue] = useState(90);
  const onMinus = () => {
    const newValue = (value || 0) - 1;
    setValue(newValue);
  };
  const onChange = (event) => {
    const value2 = event.target.value;
    setValue(value2 === "" ? value2 : +value2);
  };
  const onPlus = () => {
    const newValue = (value || 0) + 1;
    setValue(newValue);
  };
  return <NumberInput
    value={value}
    onMinus={onMinus}
    onChange={onChange}
    onPlus={onPlus}
    inputName="input"
    inputAriaLabel="number input"
    minusBtnAriaLabel="minus"
    plusBtnAriaLabel="plus"
  />;
};

export default NumberInputDefault;
