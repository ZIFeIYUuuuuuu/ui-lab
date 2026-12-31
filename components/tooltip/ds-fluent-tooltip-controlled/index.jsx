import * as React from "react";
import { Checkbox } from "@fluentui/react-checkbox";
import { Tooltip } from "@fluentui/react-tooltip";
export const Controlled = () => {
  const [visible, setVisible] = React.useState(false);
  const [enabled, setEnabled] = React.useState(false);
  return <Tooltip
    content="The checkbox controls whether the tooltip can show on hover or focus"
    relationship="description"
    visible={visible && enabled}
    onVisibleChange={(_ev, data) => setVisible(data.visible)}
  >
      <Checkbox label="Enable the tooltip" onChange={(_ev, { checked }) => setEnabled(!!checked)} />
    </Tooltip>;
};

export default Controlled;
