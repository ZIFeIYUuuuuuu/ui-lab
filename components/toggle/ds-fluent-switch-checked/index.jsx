import * as React from "react";
import { Switch } from "@fluentui/react-switch";
export const Checked = () => {
  const [checked, setChecked] = React.useState(true);
  const onChange = React.useCallback(
    (ev) => {
      setChecked(ev.currentTarget.checked);
    },
    [setChecked]
  );
  return <Switch checked={checked} onChange={onChange} label={checked ? "Checked" : "Unchecked"} />;
};

export default Checked;
