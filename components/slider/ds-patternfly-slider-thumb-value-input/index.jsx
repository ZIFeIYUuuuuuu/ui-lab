import React from "react";
import { useState } from "react";
import { Slider } from "@patternfly/react-core/dist/esm/components/Slider/Slider.js";
export const SliderThumbValueInput = () => {
  const [value, setValue] = useState(50);
  const [inputValue, setInputValue] = useState(50);
  const onChange = (_event, value2, inputValue2, setLocalInputValue) => {
    let newValue;
    if (inputValue2 === void 0) {
      newValue = Number(value2);
    } else {
      if (inputValue2 > 100) {
        newValue = 100;
        setLocalInputValue(100);
      } else if (inputValue2 < 0) {
        newValue = 0;
        setLocalInputValue(0);
      } else {
        newValue = Math.floor(inputValue2);
      }
    }
    setValue(newValue);
    setInputValue(newValue);
  };
  return <Slider
    value={value}
    isInputVisible
    inputValue={inputValue}
    inputLabel="%"
    inputPosition="aboveThumb"
    onChange={onChange}
  />;
};

export default SliderThumbValueInput;
