import React from "react";
import { useState } from "react";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { SelectGroup } from "@patternfly/react-core/dist/esm/components/Select/SelectGroup.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
export const SelectGrouped = () => {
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
    id="single-grouped-select"
    isOpen={isOpen}
    selected={selected}
    onSelect={onSelect}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    toggle={toggle}
    shouldFocusToggleOnSelect
  >
      <SelectGroup label="Group 1">
        <SelectList>
          <SelectOption value="Option 1">Option 1</SelectOption>
          <SelectOption value="Option 2">Option 2</SelectOption>
          <SelectOption value="Option 3">Option 3</SelectOption>
        </SelectList>
      </SelectGroup>
      <Divider />
      <SelectGroup label="Group 2">
        <SelectList>
          <SelectOption value="Option 4">Option 4</SelectOption>
          <SelectOption value="Option 5">Option 5</SelectOption>
          <SelectOption value="Option 6">Option 6</SelectOption>
        </SelectList>
      </SelectGroup>
    </Select>;
};

export default SelectGrouped;
