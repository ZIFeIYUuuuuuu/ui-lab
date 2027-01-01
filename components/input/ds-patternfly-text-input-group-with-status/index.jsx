import React from "react";
import { useState } from "react";
import { TextInputGroup } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroup.js";
import { TextInputGroupMain } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupMain.js";
import { TextInputGroupUtilities } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupUtilities.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { ValidatedOptions } from "@patternfly/react-core/dist/esm/helpers/constants.js";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import { FlexItem } from "@patternfly/react-core/dist/esm/layouts/Flex/FlexItem.js";
import RhMicronsSearchIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-search-icon";
import RhMicronsCloseIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-close-icon";
export const TextInputGroupWithStatus = () => {
  const [successValue, setSuccessValue] = useState("Success validation");
  const [warningValue, setWarningValue] = useState("Warning validation with custom non-status icon at start");
  const [errorValue, setErrorValue] = useState("Error validation with custom non-status icon at start and utilities");
  const showClearButton = !!errorValue;
  const showUtilities = showClearButton;
  const clearInput = () => {
    setErrorValue("");
  };
  return <Flex direction={{ default: "column" }} rowGap={{ default: "rowGapSm" }}>
      <FlexItem>
        <TextInputGroup validated={ValidatedOptions.success}>
          <TextInputGroupMain value={successValue} onChange={(_event, value) => setSuccessValue(value)} />
        </TextInputGroup>
      </FlexItem>
      <FlexItem>
        <TextInputGroup validated={ValidatedOptions.warning}>
          <TextInputGroupMain
    icon={<RhMicronsSearchIcon />}
    value={warningValue}
    onChange={(_event, value) => setWarningValue(value)}
  />
        </TextInputGroup>
      </FlexItem>
      <FlexItem>
        <TextInputGroup validated={ValidatedOptions.error}>
          <TextInputGroupMain
    icon={<RhMicronsSearchIcon />}
    value={errorValue}
    onChange={(_event, value) => setErrorValue(value)}
  />
          {showUtilities && <TextInputGroupUtilities>
              {showClearButton && <Button
    variant="plain"
    onClick={clearInput}
    aria-label="Clear button and input"
    icon={<RhMicronsCloseIcon />}
  />}
            </TextInputGroupUtilities>}
        </TextInputGroup>
      </FlexItem>
    </Flex>;
};

export default TextInputGroupWithStatus;
