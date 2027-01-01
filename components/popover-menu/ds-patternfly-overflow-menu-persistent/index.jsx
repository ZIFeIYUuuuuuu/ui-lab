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
export const OverflowMenuPersistent = () => {
  const [isOpen, setIsOpen] = useState(false);
  const onToggle = () => {
    setIsOpen(!isOpen);
  };
  const onSelect = () => {
    setIsOpen(!isOpen);
  };
  const dropdownItems = [
    <OverflowMenuDropdownItem itemId={0} key="secondary" isShared>
      Secondary
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={1} key="tertiary" isShared>
      Tertiary
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={2} key="action">
      Action 4
    </OverflowMenuDropdownItem>
  ];
  return <OverflowMenu breakpoint="lg">
      <OverflowMenuContent isPersistent>
        <OverflowMenuGroup groupType="button" isPersistent>
          <OverflowMenuItem isPersistent>
            <Button variant={ButtonVariant.primary}>Primary</Button>
          </OverflowMenuItem>
          <OverflowMenuItem>
            <Button variant={ButtonVariant.secondary}>Secondary</Button>
          </OverflowMenuItem>
          <OverflowMenuItem>
            <Button variant={ButtonVariant.tertiary}>Tertiary</Button>
          </OverflowMenuItem>
        </OverflowMenuGroup>
      </OverflowMenuContent>
      <OverflowMenuControl hasAdditionalOptions>
        <Dropdown
    onSelect={onSelect}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      aria-label="Persistent example overflow menu"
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

export default OverflowMenuPersistent;
