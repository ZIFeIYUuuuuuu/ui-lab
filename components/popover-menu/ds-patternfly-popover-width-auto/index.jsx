import React from "react";
import { Popover } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const PopoverWidthAuto = () => <div style={{ margin: "50px" }}>
    <Popover
  aria-label="Popover with auto-width"
  hasAutoWidth
  bodyContent={() => <div>Removes fixed-width and allows width to be defined by contents</div>}
  appendTo={() => document.body}
>
      <Button>Toggle popover</Button>
    </Popover>
  </div>;

export default PopoverWidthAuto;
