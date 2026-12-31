import React from "react";
import { useState } from "react";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { MenuFooter } from "@patternfly/react-core/dist/esm/components/Menu/MenuFooter.js";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const SelectFooter = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("Select a value");
  const onToggleClick = () => {
    setIsOpen(!isOpen);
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
  function onSelect(event, value) {
    if (typeof value === "undefined") {
      return;
    }
    setSelected(value.toString());
  }
  return <Select
    isOpen={isOpen}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    onOpenChangeKeys={["Escape"]}
    toggle={toggle}
    id="menu-with-footer"
    onSelect={onSelect}
    selected={selected}
  >
      <SelectList>
        <SelectOption value="Option 1">Option 1</SelectOption>
        <SelectOption value="Option 2">Option 2</SelectOption>
        <SelectOption value="Option 3">Option 3</SelectOption>
      </SelectList>
      <MenuFooter>
        <Button variant="link" isInline>
          Footer action
        </Button>
      </MenuFooter>
    </Select>;
};

export default SelectFooter;
