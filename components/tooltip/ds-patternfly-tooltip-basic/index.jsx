import React from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Tooltip } from "@patternfly/react-core/dist/esm/components/Tooltip/Tooltip.js";
export const TooltipBasic = () => <div style={{ margin: "100px" }}>
    <Tooltip
  content={<div>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam id feugiat augue, nec fringilla turpis.
        </div>}
>
      <Button>I have a tooltip!</Button>
    </Tooltip>
  </div>;

export default TooltipBasic;
