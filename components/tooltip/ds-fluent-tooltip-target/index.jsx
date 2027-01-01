import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Tooltip } from "@fluentui/react-tooltip";
import { ArrowRoutingRegular } from "@fluentui/react-icons/svg/arrow-routing";
export const Target = () => {
  const [iconRef, setIconRef] = React.useState(null);
  return <Tooltip
    positioning={{ target: iconRef }}
    withArrow
    content="This tooltip points to the icon"
    relationship="description"
  >
      <Button icon={{ ref: setIconRef, children: <ArrowRoutingRegular /> }}>Button with icon</Button>
    </Tooltip>;
};

export default Target;
