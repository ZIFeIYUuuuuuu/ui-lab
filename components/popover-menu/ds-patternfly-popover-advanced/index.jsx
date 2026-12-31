import React from "react";
import { useState } from "react";
import { Popover, PopoverPosition } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const PopoverAdvanced = () => {
  const [position, setPosition] = useState(PopoverPosition.auto);
  const [show, setShow] = useState(false);
  const [keepInViewChecked, setKeepInViewChecked] = useState(true);
  const handleKeepInViewChange = (checked) => {
    setKeepInViewChecked(checked);
  };
  const handleProgrammaticChange = (checked) => {
    setShow(checked);
  };
  const shouldClose = (_event, _fn) => {
    setShow(false);
  };
  const shouldOpen = (_event, _fn) => {
    setShow(true);
  };
  return <>
      <div>
        <span style={{ paddingRight: "10px" }}>Popover position</span>
        <select
    aria-label="Popover position"
    onChange={(event) => {
      setPosition(event.target.value);
    }}
  >
          {Object.values(PopoverPosition).map((position2) => <option key={position2} value={position2}>
              {position2}
            </option>)}
        </select>
        <Checkbox
    label="Flip popover if the position falls outside the view"
    isChecked={keepInViewChecked}
    onChange={(_event, checked) => handleKeepInViewChange(checked)}
    aria-label="Keep in view"
    id="popover-advanced-check-1"
  />
        <Checkbox
    label="Toggle popover from outside"
    isChecked={show}
    onChange={(_event, checked) => handleProgrammaticChange(checked)}
    aria-label="Toggle popover from outside"
    id="popover-advanced-check-2"
  />
      </div>

      <div style={{ margin: "50px" }}>
        <Popover
    aria-label="Advanced popover usages example"
    position={position}
    hideOnOutsideClick={false}
    isVisible={show}
    shouldClose={shouldClose}
    shouldOpen={shouldOpen}
    enableFlip={keepInViewChecked}
    headerContent={<div>Popover header</div>}
    bodyContent={<div>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam id feugiat augue, nec fringilla turpis.
            </div>}
    footerContent="Popover footer"
  >
          <Button>Toggle popover</Button>
        </Popover>
      </div>
    </>;
};

export default PopoverAdvanced;
