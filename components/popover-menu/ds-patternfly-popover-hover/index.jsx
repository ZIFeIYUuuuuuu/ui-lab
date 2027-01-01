import React from "react";
import { Popover } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const PopoverHover = () => <div style={{ margin: "50px" }}>
    <Popover
  triggerAction="hover"
  aria-label="Hoverable popover"
  headerContent={<div>Popover header</div>}
  bodyContent={<div>This popover opens on hover.</div>}
  footerContent="Popover footer"
>
      <Button disabled>Hover to trigger popover</Button>
    </Popover>
  </div>;

export default PopoverHover;
