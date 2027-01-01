import React from "react";
import { useState } from "react";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
export const DropdownBasic = () => {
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
    toggle={(toggleRef) => <MenuToggle ref={toggleRef} onClick={onToggleClick} isExpanded={isOpen}>
          Dropdown
        </MenuToggle>}
    ouiaId="BasicDropdown"
    shouldFocusToggleOnSelect
  >
      <DropdownList>
        <DropdownItem value={0} key="action">
          Action
        </DropdownItem>
        <DropdownItem
    value={1}
    key="link"
    to="#default-link2"
    onClick={(ev) => ev.preventDefault()}
  >
          Link
        </DropdownItem>
        <DropdownItem value={2} isDisabled key="disabled action">
          Disabled Action
        </DropdownItem>
        <DropdownItem value={3} isDisabled key="disabled link" to="#default-link4">
          Disabled Link
        </DropdownItem>
        <DropdownItem
    value={4}
    isAriaDisabled
    key="aria-disabled link"
    to="#default-link5"
    tooltipProps={{ content: "aria-disabled link", position: "top" }}
  >
          Aria-disabled Link
        </DropdownItem>
        <Divider component="li" key="separator" />
        <DropdownItem value={5} key="separated action">
          Separated Action
        </DropdownItem>
        <DropdownItem value={6} key="separated link" to="#default-link6" onClick={(ev) => ev.preventDefault()}>
          Separated Link
        </DropdownItem>
      </DropdownList>
    </Dropdown>;
};

export default DropdownBasic;
