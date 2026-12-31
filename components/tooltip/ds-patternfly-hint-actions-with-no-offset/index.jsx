import React from "react";
import { useState } from "react";
import { Hint } from "@patternfly/react-core/dist/esm/components/Hint/Hint.js";
import { HintTitle } from "@patternfly/react-core/dist/esm/components/Hint/HintTitle.js";
import { HintBody } from "@patternfly/react-core/dist/esm/components/Hint/HintBody.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
export const HintActionsWithNoOffset = () => {
  const [hasNoActionsOffset, setHasNoActionsOffset] = useState(false);
  const toggleOffset = (checked) => {
    setHasNoActionsOffset(checked);
  };
  const actions = <Button variant="primary">Action</Button>;
  return <>
      <Checkbox
    label="actions hasNoOffset"
    isChecked={hasNoActionsOffset}
    onChange={(_event, checked) => toggleOffset(checked)}
    aria-label="remove actions offset"
    id="toggle-actions-offset"
    name="toggle-actions-offset"
  />
      <div style={{ marginTop: "15px" }}>
        <Hint actions={actions} hasNoActionsOffset={hasNoActionsOffset}>
          <HintTitle>Do more with Find it Fix it capabilities</HintTitle>
          <HintBody>
            Upgrade to Red Hat Smart Management to remediate all your systems across regions and geographies.
          </HintBody>
        </Hint>
      </div>
    </>;
};

export default HintActionsWithNoOffset;
