import React from "react";
import { useReducer, useState } from "react";
import { NumberInput } from "@patternfly/react-core/dist/esm/components/NumberInput/NumberInput.js";
import { ValidatedOptions } from "@patternfly/react-core/dist/esm/helpers/constants.js";
export const NumberInputWithStatus = () => {
  const max = 10;
  const min = 0;
  const [validated, setValidated] = useState(ValidatedOptions.success);
  const [value, setValue] = useReducer((state, newVal) => Math.max(min, Math.min(max, Number(newVal))), 5);
  const onPlus = () => {
    const newVal = (value || 0) + 1;
    setValue(newVal);
    validate(newVal);
  };
  const onMinus = () => {
    const newVal = (value || 0) - 1;
    setValue(newVal);
    validate(newVal);
  };
  const onChange = (event) => {
    const value2 = event.target.value;
    setValue(value2 === "" ? value2 : +value2);
    validate(value2);
  };
  const validate = (newVal) => {
    const diff = Math.abs(5 - newVal);
    if (diff > 3) {
      setValidated(ValidatedOptions.error);
    } else if (diff > 1) {
      setValidated(ValidatedOptions.warning);
    } else {
      setValidated(ValidatedOptions.success);
    }
  };
  return <>
      In the following example, the validated status will update based on the value of the number input and how far from
      the number 5 it is.
      <br />
      <NumberInput
    validated={validated}
    value={value}
    min={0}
    max={10}
    onMinus={onMinus}
    onPlus={onPlus}
    onChange={onChange}
    inputName="input"
    inputAriaLabel="number input"
    minusBtnAriaLabel="minus"
    plusBtnAriaLabel="plus"
  />
    </>;
};

export default NumberInputWithStatus;
