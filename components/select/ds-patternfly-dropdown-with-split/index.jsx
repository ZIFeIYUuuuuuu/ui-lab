import React from "react";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { MenuToggleCheckbox } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggleCheckbox.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import { useRef, useState } from "react";
export const DropdownSplitButtonText = () => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null);
  const onFocus = () => {
    if (!toggleRef.current) {
      return;
    }
    const toggleButton = toggleRef.current.querySelector("button[aria-expanded]");
    toggleButton?.focus();
  };
  const onSelect = () => {
    setIsOpen(false);
    onFocus();
  };
  const onToggleClick = () => {
    setIsOpen(!isOpen);
  };
  return <Dropdown
    onSelect={onSelect}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    toggle={(toggleRefCallback) => <MenuToggle
      ref={(node) => {
        if (typeof toggleRefCallback === "function") {
          toggleRefCallback(node);
        } else if (toggleRefCallback) {
          toggleRefCallback.current = node;
        }
        toggleRef.current = node;
      }}
      splitButtonItems={[
        <MenuToggleCheckbox id="split-button-checkbox-example" key="split-checkbox" aria-label="Select all" />
      ]}
      aria-label="Dropdown with checkbox split button"
      onClick={onToggleClick}
      isExpanded={isOpen}
    />}
    isOpen={isOpen}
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

export default DropdownSplitButtonText;
