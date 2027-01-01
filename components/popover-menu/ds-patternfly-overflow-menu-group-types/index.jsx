import React from "react";
import { useState } from "react";
import { OverflowMenu } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenu.js";
import { OverflowMenuControl } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuControl.js";
import { OverflowMenuContent } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuContent.js";
import { OverflowMenuGroup } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuGroup.js";
import { OverflowMenuItem } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuItem.js";
import { OverflowMenuDropdownItem } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuDropdownItem.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Button, ButtonVariant } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
import AlignLeftIcon from "@patternfly/react-icons/dist/esm/icons/align-left-icon";
import AlignCenterIcon from "@patternfly/react-icons/dist/esm/icons/align-center-icon";
import AlignRightIcon from "@patternfly/react-icons/dist/esm/icons/align-right-icon";
export const OverflowMenuGroupTypes = () => {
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
    <OverflowMenuDropdownItem itemId={3} key="primary" isShared>
      Primary
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={4} key="secondary" isShared>
      Secondary
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={5} key="tertiary" isShared>
      Tertiary
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={6} key="action1" isShared>
      Action 1
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={7} key="action2" isShared>
      Action 2
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={8} key="action3" isShared>
      Action 3
    </OverflowMenuDropdownItem>
  ];
  return <OverflowMenu breakpoint="lg">
      <OverflowMenuContent>
        <OverflowMenuGroup>
          <OverflowMenuItem>Item</OverflowMenuItem>
          <OverflowMenuItem>Item</OverflowMenuItem>
          <OverflowMenuItem>Item</OverflowMenuItem>
        </OverflowMenuGroup>
        <OverflowMenuGroup groupType="button">
          <OverflowMenuItem>
            <Button variant={ButtonVariant.primary}>Primary</Button>
          </OverflowMenuItem>
          <OverflowMenuItem>
            <Button variant={ButtonVariant.secondary}>Secondary</Button>
          </OverflowMenuItem>
          <OverflowMenuItem>
            <Button variant={ButtonVariant.tertiary}>Tertiary</Button>
          </OverflowMenuItem>
        </OverflowMenuGroup>
        <OverflowMenuGroup groupType="icon">
          <OverflowMenuItem>
            <Button variant={ButtonVariant.plain} aria-label="Align left" icon={<AlignLeftIcon />} />
          </OverflowMenuItem>
          <OverflowMenuItem>
            <Button variant={ButtonVariant.plain} aria-label="Align center" icon={<AlignCenterIcon />} />
          </OverflowMenuItem>
          <OverflowMenuItem>
            <Button variant={ButtonVariant.plain} aria-label="Align right" icon={<AlignRightIcon />} />
          </OverflowMenuItem>
        </OverflowMenuGroup>
      </OverflowMenuContent>
      <OverflowMenuControl>
        <Dropdown
    onSelect={onSelect}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      aria-label="Group example overflow menu"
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

export default OverflowMenuGroupTypes;
