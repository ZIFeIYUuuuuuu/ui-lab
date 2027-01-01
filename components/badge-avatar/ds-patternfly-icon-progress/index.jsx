import React from "react";
import { Fragment, useState } from "react";
import { Icon } from "@patternfly/react-core/dist/esm/components/Icon/Icon.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import RhUiCheckCircleFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-check-circle-fill-icon";
export const IconProgress = () => {
  const [isInProgress, setIsInProgress] = useState(false);
  return <Fragment>
      <div style={{ marginBottom: "12px" }}>
        <Checkbox
    label="Toggle in progress state"
    isChecked={isInProgress}
    onChange={(_event, checked) => setIsInProgress(checked)}
    aria-label="Set icon progress state"
    id="toggle-icon-progress"
    name="toggle-icon-progress"
  />
      </div>
      <Icon isInProgress={isInProgress}>
        <RhUiCheckCircleFillIcon />
      </Icon>
    </Fragment>;
};

export default IconProgress;
