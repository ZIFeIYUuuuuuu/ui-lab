import React from "react";
import { useState } from "react";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownGroup } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownGroup.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
export const DropdownWithGroups = () => {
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
    shouldFocusToggleOnSelect
  >
      <DropdownGroup>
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
        </DropdownList>
      </DropdownGroup>
      <Divider component="li" />
      <DropdownGroup label="Group 2" labelHeadingLevel="h3">
        <DropdownList>
          <DropdownItem value={2} key="group2 action">
            Group 2 action
          </DropdownItem>
          <DropdownItem value={3} key="group2 link" to="#default-link4" onClick={(ev) => ev.preventDefault()}>
            Group 2 link
          </DropdownItem>
        </DropdownList>
      </DropdownGroup>
      <Divider />
      <DropdownGroup label="Group 3" labelHeadingLevel="h3">
        <DropdownList>
          <DropdownItem value={4} key="group3 action">
            Group 3 action
          </DropdownItem>
          <DropdownItem value={5} key="group3 link" to="#default-link6" onClick={(ev) => ev.preventDefault()}>
            Group 3 link
          </DropdownItem>
        </DropdownList>
      </DropdownGroup>
    </Dropdown>;
};

export default DropdownWithGroups;
