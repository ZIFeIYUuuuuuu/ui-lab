import React from "react";
import { useState } from "react";
import { TextInputGroup } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroup.js";
import { TextInputGroupMain } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupMain.js";
import { TextInputGroupUtilities } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupUtilities.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import RhMicronsSearchIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-search-icon";
import RhMicronsCloseIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-close-icon";
export const TextInputGroupUtilitiesAndIcon = () => {
  const [inputValue, setInputValue] = useState("");
  const handleInputChange = (_event, value) => {
    setInputValue(value);
  };
  const showClearButton = !!inputValue;
  const showUtilities = showClearButton;
  const clearInput = () => {
    setInputValue("");
  };
  return <TextInputGroup>
      <TextInputGroupMain icon={<RhMicronsSearchIcon />} value={inputValue} onChange={handleInputChange} />
      {showUtilities && <TextInputGroupUtilities>
          {showClearButton && <Button
    variant="plain"
    onClick={clearInput}
    aria-label="Clear button and input"
    icon={<RhMicronsCloseIcon />}
  />}
        </TextInputGroupUtilities>}
    </TextInputGroup>;
};

export default TextInputGroupUtilitiesAndIcon;
