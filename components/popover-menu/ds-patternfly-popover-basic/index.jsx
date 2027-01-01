import React from "react";
import { Popover } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const PopoverBasic = () => <div style={{ margin: "50px" }}>
    <Popover
  aria-label="Basic popover"
  headerContent={<div>Popover header</div>}
  bodyContent={<div>Popovers are triggered by click rather than hover.</div>}
  footerContent="Popover footer"
>
      <Button>Toggle popover</Button>
    </Popover>
  </div>;

export default PopoverBasic;
