import React from "react";
import { useState } from "react";
import { Switch } from "@patternfly/react-core/dist/esm/components/Switch/Switch.js";
export const SwitchCheckedWithLabel = () => {
  const [isChecked, setIsChecked] = useState(true);
  const handleChange = (_event, checked) => {
    setIsChecked(checked);
  };
  return <Switch
    label="Togglable option for check icon example"
    id="checked-with-label-switch-on"
    isChecked={isChecked}
    hasCheckIcon
    onChange={handleChange}
  />;
};

export default SwitchCheckedWithLabel;
