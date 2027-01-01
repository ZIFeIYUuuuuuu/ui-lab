import * as React from "react";
import { Checkbox } from "@fluentui/react-checkbox";
export const Checked = () => {
  const [checked, setChecked] = React.useState(true);
  return <Checkbox checked={checked} onChange={(ev, data) => setChecked(data.checked)} label="Checked" />;
};

export default Checked;
