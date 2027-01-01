import React from "react";
import { Fragment, useState } from "react";
import { NumberInput } from "@patternfly/react-core/dist/esm/components/NumberInput/NumberInput.js";
export const NumberInputUnit = () => {
  const [value1, setValue1] = useState(90);
  const [value2, setValue2] = useState(Number(1 .toFixed(2)));
  const onMinus1 = () => setValue1((value1 || 0) - 1);
  const onChange1 = (event) => {
    const value = event.target.value;
    setValue1(value === "" ? value : +value);
  };
  const onPlus1 = () => setValue1((value1 || 0) + 1);
  const onMinus2 = () => {
    const newValue = Number(((value2 || 0) - 0.01).toFixed(2));
    setValue2(newValue);
  };
  const onChange2 = (event) => {
    const value = event.target.value;
    setValue2(value === "" ? value : +value);
  };
  const onPlus2 = () => {
    const newValue = Number(((value2 || 0) + 0.01).toFixed(2));
    setValue2(newValue);
  };
  return <Fragment>
      <NumberInput
    value={value1}
    onMinus={onMinus1}
    onChange={onChange1}
    onPlus={onPlus1}
    inputName="input 1"
    inputAriaLabel="number input 1"
    minusBtnAriaLabel="minus 1"
    plusBtnAriaLabel="plus 1"
    unit="%"
  />
      <br />
      <br />
      <NumberInput
    value={value2}
    onMinus={onMinus2}
    onChange={onChange2}
    onPlus={onPlus2}
    inputName="input 2"
    inputAriaLabel="number input 2"
    minusBtnAriaLabel="minus 0.01"
    plusBtnAriaLabel="plus 0.01"
    unit="$"
    unitPosition="before"
  />
    </Fragment>;
};

export default NumberInputUnit;
