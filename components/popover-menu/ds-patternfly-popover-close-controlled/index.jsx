import React from "react";
import { useState } from "react";
import { Popover } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const PopoverCloseControlled = () => {
  const [isVisible, setIsVisible] = useState(false);
  return <div style={{ margin: "50px" }}>
      <Popover
    aria-label="Popover with button in the body that can close it"
    isVisible={isVisible}
    shouldOpen={(_event, _fn) => setIsVisible(true)}
    shouldClose={(_event, _fn) => setIsVisible(false)}
    headerContent={<div>Popover header</div>}
    bodyContent={<div>
            <div>A controlled popover can be closed by updating its isVisible state after some user interaction.</div>
            <div>
              <button onClick={() => setIsVisible(false)}>Close popover</button>
            </div>
          </div>}
    footerContent="Popover footer"
  >
        <Button>Toggle popover</Button>
      </Popover>
    </div>;
};

export default PopoverCloseControlled;
