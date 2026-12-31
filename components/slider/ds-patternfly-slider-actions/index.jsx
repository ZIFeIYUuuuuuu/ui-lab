import React from "react";
import { useState } from "react";
import { Slider } from "@patternfly/react-core/dist/esm/components/Slider/Slider.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Content } from "@patternfly/react-core/dist/esm/components/Content/Content.js";
import RhUiMinusIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-minus-icon";
import RhUiAddIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-add-icon";
import RhUiLockFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-lock-fill-icon";
import RhUiUnlockFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-unlock-fill-icon";
export const SliderActions = () => {
  const [value1, setValue1] = useState(50);
  const [value2, setValue2] = useState(50);
  const [inputValue, setInputValue] = useState(50);
  const [isDisabled, setIsDisabled] = useState(false);
  const onChange1 = (_event, value) => {
    setValue1(Math.floor(Number(value)));
  };
  const onChange2 = (_event, value, inputValue2, setLocalInputValue) => {
    let newValue;
    if (inputValue2 === void 0) {
      newValue = Math.floor(Number(value));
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
    setValue2(newValue);
    setInputValue(newValue);
  };
  const onMinusClick = () => {
    const newValue = value1 - 1;
    if (newValue >= 0) {
      setValue1(newValue);
    }
  };
  const onPlusClick = () => {
    const newValue = value1 + 1;
    if (newValue <= 100) {
      setValue1(newValue);
    }
  };
  const buildAction = (isDisabled2) => <Button
    variant="plain"
    aria-label={isDisabled2 ? "Lock" : "Unlock"}
    onClick={() => setIsDisabled(!isDisabled2)}
    icon={isDisabled2 ? <RhUiLockFillIcon /> : <RhUiUnlockFillIcon />}
  />;
  return <>
      <Content component="h3">Slider value is: {value1}</Content>
      <Slider
    value={value1}
    onChange={onChange1}
    startActions={<Button variant="plain" aria-label="Minus" onClick={onMinusClick} icon={<RhUiMinusIcon />} />}
    endActions={<Button variant="plain" aria-label="Plus" onClick={onPlusClick} icon={<RhUiAddIcon />} />}
  />
      <br />
      <br />
      <Slider
    value={value2}
    inputValue={inputValue}
    onChange={onChange2}
    inputLabel="%"
    isInputVisible
    isDisabled={isDisabled}
    endActions={buildAction(isDisabled)}
  />
    </>;
};

export default SliderActions;
