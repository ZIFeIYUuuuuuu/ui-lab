import React from "react";
import { useState } from "react";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
export const DropdownWithDescriptions = () => {
  const [isOpen, setIsOpen] = useState(false);
  const onToggleClick = () => {
    setIsOpen(!isOpen);
  };
  const onSelect = (_event, value) => {
    console.log("selected", value);
    setIsOpen(false);
  };
  return <Dropdown
    isOpen={isOpen}
    onSelect={onSelect}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    toggle={(toggleRef) => <MenuToggle ref={toggleRef} isFullWidth onClick={onToggleClick} isExpanded={isOpen}>
          Dropdown
        </MenuToggle>}
    shouldFocusToggleOnSelect
  >
      <DropdownList>
        <DropdownItem value={0} key="action" description="This is a description">
          Action
        </DropdownItem>
        <DropdownItem
    value={1}
    key="link"
    description="This is a very long description that describes the menu item"
    to="#default-link2"
    onClick={(ev) => ev.preventDefault()}
  >
          Link
        </DropdownItem>
        <DropdownItem value={2} isDisabled description="Disabled link description" key="disabled action">
          Disabled action
        </DropdownItem>
        <DropdownItem value={3} isDisabled description="This is a description" key="disabled link" to="#default-link4">
          Disabled link
        </DropdownItem>
      </DropdownList>
    </Dropdown>;
};

export default DropdownWithDescriptions;
