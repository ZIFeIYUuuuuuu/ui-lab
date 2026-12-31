import React from "react";
import { Fragment, useState } from "react";
import { NumberInput } from "@patternfly/react-core/dist/esm/components/NumberInput/NumberInput.js";
export const NumberInputUnitThreshold = () => {
  const [value, setValue] = useState(0);
  const minValue = 0;
  const maxValue = 10;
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
  const onMinus = () => {
    const newValue = normalizeBetween(value - 1, minValue, maxValue);
    setValue(newValue);
  };
  const onChange = (event) => {
    const value2 = event.target.value;
    setValue(value2 === "" ? value2 : +value2);
  };
  const onBlur = (event) => {
    const blurVal = +event.target.value;
    if (blurVal < minValue) {
      setValue(minValue);
    } else if (blurVal > maxValue) {
      setValue(maxValue);
    }
  };
  const onPlus = () => {
    const newValue = normalizeBetween(value + 1, minValue, maxValue);
    setValue(newValue);
  };
  return <Fragment>
      With a minimum value of 0 and maximum value of 10
      <br />
      <NumberInput
    value={value}
    min={minValue}
    max={maxValue}
    onMinus={onMinus}
    onChange={onChange}
    onBlur={onBlur}
    onPlus={onPlus}
    inputName="input"
    inputAriaLabel="number input"
    minusBtnAriaLabel="minus"
    plusBtnAriaLabel="plus"
    unit="%"
  />
    </Fragment>;
};

export default NumberInputUnitThreshold;
