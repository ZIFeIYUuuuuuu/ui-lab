import React from "react";
import { useRef, useState } from "react";
import { Breadcrumb } from "@patternfly/react-core/dist/esm/components/Breadcrumb/Breadcrumb.js";
import { BreadcrumbItem } from "@patternfly/react-core/dist/esm/components/Breadcrumb/BreadcrumbItem.js";
import { BreadcrumbHeading } from "@patternfly/react-core/dist/esm/components/Breadcrumb/BreadcrumbHeading.js";
import { Badge } from "@patternfly/react-core/dist/esm/components/Badge/Badge.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { Icon } from "@patternfly/react-core/dist/esm/components/Icon/Icon.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import RhMicronsCaretLeftIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-caret-left-icon";
const dropdownItems = [
  <DropdownItem
    icon={<Icon shouldMirrorRTL>
        <RhMicronsCaretLeftIcon />
      </Icon>}
    key="edit"
  >
    Edit
  </DropdownItem>,
  <DropdownItem
    icon={<Icon shouldMirrorRTL>
        <RhMicronsCaretLeftIcon />
      </Icon>}
    key="action"
  >
    Deployment
  </DropdownItem>,
  <DropdownItem
    icon={<Icon shouldMirrorRTL>
        <RhMicronsCaretLeftIcon />
      </Icon>}
    key="apps"
  >
    Applications
  </DropdownItem>
];
export const BreadcrumbDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const badgeToggleRef = useRef(void 0);
  const onToggle = () => setIsOpen(!isOpen);
  const onSelect = () => {
    setIsOpen((prevIsOpen) => !prevIsOpen);
    badgeToggleRef?.current?.focus();
  };
  return <Breadcrumb>
      <BreadcrumbItem component="button">Section home</BreadcrumbItem>
      <BreadcrumbItem isDropdown>
        <Dropdown
    onSelect={onSelect}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    toggle={(toggleRef) => <MenuToggle
      size="sm"
      badge={<Badge isRead screenReaderText="additional items">
                  {dropdownItems.length}
                </Badge>}
      ref={toggleRef}
      onClick={onToggle}
      isExpanded={isOpen}
      variant="plainText"
    />}
    isOpen={isOpen}
  >
          <DropdownList>{dropdownItems.map((dropdownItem) => dropdownItem)}</DropdownList>
        </Dropdown>
      </BreadcrumbItem>
      <BreadcrumbHeading component="button">Section title</BreadcrumbHeading>
    </Breadcrumb>;
};

export default BreadcrumbDropdown;
