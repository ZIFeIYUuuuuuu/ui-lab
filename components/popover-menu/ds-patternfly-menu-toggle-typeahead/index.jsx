import React from "react";
import { useState } from "react";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { TextInputGroup } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroup.js";
import { TextInputGroupMain } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupMain.js";
import { TextInputGroupUtilities } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupUtilities.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import RhMicronsCloseIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-close-icon";
export const MenuToggleTypeahead = () => {
  const [inputValue, setInputValue] = useState("");
  const onTextInputChange = (_event, value) => {
    setInputValue(value);
  };
  return <MenuToggle aria-haspopup={false} variant="typeahead" isFullWidth aria-label="Typeahead menu toggle">
      <TextInputGroup isPlain>
        <TextInputGroupMain
    value={inputValue}
    onChange={onTextInputChange}
    id="typeahead-select-input"
    autoComplete="off"
  />

        <TextInputGroupUtilities>
          {!!inputValue && <Button
    variant="plain"
    onClick={() => setInputValue("")}
    aria-label="Clear input value"
    icon={<RhMicronsCloseIcon />}
  />}
        </TextInputGroupUtilities>
      </TextInputGroup>
    </MenuToggle>;
};

export default MenuToggleTypeahead;
