import React from "react";
import { useState } from "react";
import { Switch } from "@patternfly/react-core/dist/esm/components/Switch/Switch.js";
export const SwitchBasic = () => {
  const [isChecked, setIsChecked] = useState(true);
  const handleChange = (_event, checked) => {
    setIsChecked(checked);
  };
  return <Switch
    id="simple-switch"
    label="Togglable option for basic example"
    isChecked={isChecked}
    onChange={handleChange}
    ouiaId="BasicSwitch"
  />;
};

export default SwitchBasic;
