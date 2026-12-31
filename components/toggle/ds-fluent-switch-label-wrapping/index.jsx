import React from "react";
import { Switch } from "@fluentui/react-switch";
export const LabelWrapping = () => <Switch
  style={{ maxWidth: "400px" }}
  label="Here is an example of a Switch with a long label and it starts to wrap to a second line."
/>;

export default LabelWrapping;
