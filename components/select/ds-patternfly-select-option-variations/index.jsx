import React from "react";
import { useState } from "react";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import RhUiNotificationFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-notification-fill-icon";
export const SelectOptionVariations = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("Select a value");
  const onToggleClick = () => {
    setIsOpen(!isOpen);
  };
  const onSelect = (_event, value) => {
    console.log("selected", value);
    setSelected(value);
    setIsOpen(false);
  };
  const toggle = (toggleRef) => <MenuToggle
    aria-haspopup="listbox"
    ref={toggleRef}
    onClick={onToggleClick}
    isExpanded={isOpen}
    style={{
      width: "200px"
    }}
  >
      {selected}
    </MenuToggle>;
  return <Select
    id="option-variations-select"
    isOpen={isOpen}
    selected={selected}
    onSelect={onSelect}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    toggle={toggle}
    shouldFocusToggleOnSelect
  >
      <SelectList>
        <SelectOption value="Basic option">Basic option</SelectOption>
        <SelectOption value="Option with description" description="This is a description">
          Option with description
        </SelectOption>
        <SelectOption
    to="#"
    onClick={(event) => event.preventDefault()}
    value="Option with link"
    isExternalLink
  >
          Option with link
        </SelectOption>
        <SelectOption value="Option with icon" icon={<RhUiNotificationFillIcon />}>
          Option with icon
        </SelectOption>
        <SelectOption value="Disabled option" isDisabled>
          Disabled option
        </SelectOption>
        <SelectOption value="See Menu for additional variations!">See Menu for additional variations!</SelectOption>
      </SelectList>
    </Select>;
};

export default SelectOptionVariations;
