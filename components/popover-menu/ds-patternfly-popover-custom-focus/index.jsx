import React from "react";
import { Popover } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const PopoverCustomFocus = () => <Popover
  elementToFocus="#popover-cancel-button"
  showClose={false}
  aria-label="Popover with custom focus"
  headerContent={<div>Popover header</div>}
  bodyContent={<div>
        Lorem ipsum dolor sit amet, consectetur adipisicing elit.{" "}
        <Button
    onClick={(event) => event.preventDefault()}
    component="a"
    isInline
    variant="link"
    href="#basic"
  >
          View the basic example
        </Button>
      </div>}
  footerContent={(hide) => <Button onClick={hide} variant="secondary" id="popover-cancel-button">
        Cancel
      </Button>}
>
    <Button>Toggle popover with custom focus</Button>
  </Popover>;

export default PopoverCustomFocus;
