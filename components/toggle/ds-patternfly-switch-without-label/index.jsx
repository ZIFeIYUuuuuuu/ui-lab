import React from "react";
import { useState } from "react";
import { Switch } from "@patternfly/react-core/dist/esm/components/Switch/Switch.js";
export const SwitchWithoutLabel = () => {
  const [isChecked, setIsChecked] = useState(true);
  const handleChange = (_event, checked) => {
    setIsChecked(checked);
  };
  return <Switch
    id="no-label-switch-on"
    aria-label="Togglable option for no visible label example"
    isChecked={isChecked}
    onChange={handleChange}
  />;
};

export default SwitchWithoutLabel;
