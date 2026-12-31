import React from "react";
import { Fragment, useState } from "react";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
export const SelectBasic = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("Select a value");
  const [isDisabled, setIsDisabled] = useState(false);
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
    isDisabled={isDisabled}
    style={{
      width: "200px"
    }}
  >
      {selected}
    </MenuToggle>;
  return <Fragment>
      <Checkbox
    id="toggle-disabled"
    label="isDisabled"
    isChecked={isDisabled}
    onChange={(_event, checked) => setIsDisabled(checked)}
    style={{ marginBottom: 20 }}
  />
      <Select
    id="single-select"
    isOpen={isOpen}
    selected={selected}
    onSelect={onSelect}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    toggle={toggle}
    shouldFocusToggleOnSelect
  >
        <SelectList>
          <SelectOption value="Option 1">Option 1</SelectOption>
          <SelectOption value="Option 2">Option 2</SelectOption>
          <SelectOption value="Option 3">Option 3</SelectOption>
        </SelectList>
      </Select>
    </Fragment>;
};

export default SelectBasic;
