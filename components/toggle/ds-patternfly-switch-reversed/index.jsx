import React from "react";
import { useState } from "react";
import { Switch } from "@patternfly/react-core/dist/esm/components/Switch/Switch.js";
export const SwitchReversed = () => {
  const [isChecked, setIsChecked] = useState(true);
  const handleChange = (_event, checked) => {
    setIsChecked(checked);
  };
  return <Switch
    id="reversed-switch"
    label="Togglable option for reversed example"
    isChecked={isChecked}
    onChange={handleChange}
    isReversed
  />;
};

export default SwitchReversed;
