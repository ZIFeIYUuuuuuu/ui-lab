import React from "react";
import { useState } from "react";
import { OverflowMenu } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenu.js";
import { OverflowMenuControl } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuControl.js";
import { OverflowMenuContent } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuContent.js";
import { OverflowMenuGroup } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuGroup.js";
import { OverflowMenuItem } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuItem.js";
import { OverflowMenuDropdownItem } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuDropdownItem.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const OverflowMenuBreakpointOnContainer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const onToggle = () => {
    setIsOpen(!isOpen);
  };
  const onSelect = () => {
    setIsOpen(!isOpen);
  };
  const dropdownItems = [
    <OverflowMenuDropdownItem itemId={0} key="item1" isShared>
      Item 1
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={1} key="item2" isShared>
      Item 2
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={2} key="item3" isShared>
      Item 3
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={3} key="item4" isShared>
      Item 4
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={5} key="item5" isShared>
      Item 5
    </OverflowMenuDropdownItem>
  ];
  return <OverflowMenu breakpoint="lg">
      <OverflowMenuContent>
        <OverflowMenuItem>Item</OverflowMenuItem>
        <OverflowMenuItem>Item</OverflowMenuItem>
        <OverflowMenuGroup>
          <OverflowMenuItem>Item</OverflowMenuItem>
          <OverflowMenuItem>Item</OverflowMenuItem>
          <OverflowMenuItem>Item</OverflowMenuItem>
        </OverflowMenuGroup>
      </OverflowMenuContent>
      <OverflowMenuControl>
        <Dropdown
    onSelect={onSelect}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      aria-label="Simple example overflow menu"
      variant="plain"
      onClick={onToggle}
      isExpanded={isOpen}
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
    isOpen={isOpen}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
  >
          <DropdownList>{dropdownItems}</DropdownList>
        </Dropdown>
      </OverflowMenuControl>
    </OverflowMenu>;
};

export default OverflowMenuBreakpointOnContainer;
