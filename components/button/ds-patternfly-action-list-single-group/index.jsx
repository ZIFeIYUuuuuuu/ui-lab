import React from "react";
import { Fragment, useState } from "react";
import { ActionList } from "@patternfly/react-core/dist/esm/components/ActionList/ActionList.js";
import { ActionListGroup } from "@patternfly/react-core/dist/esm/components/ActionList/ActionListGroup.js";
import { ActionListItem } from "@patternfly/react-core/dist/esm/components/ActionList/ActionListItem.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const ActionListSingleGroup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const onToggle = () => {
    setIsOpen(!isOpen);
  };
  const onSelect = (event) => {
    event?.stopPropagation();
    setIsOpen(!isOpen);
  };
  const dropdownItems = <>
      <DropdownItem to="#" key="link">
        Link
      </DropdownItem>
      <DropdownItem key="action">Action</DropdownItem>
      <DropdownItem to="#" key="disabled link" isDisabled>
        Disabled Link
      </DropdownItem>
      <DropdownItem key="disabled action" isDisabled>
        Disabled Action
      </DropdownItem>
      <Divider component="li" key="separator" />
      <DropdownItem to="#" key="separated link">
        Separated Link
      </DropdownItem>
      <DropdownItem key="separated action">Separated Action</DropdownItem>
    </>;
  return <Fragment>
      <ActionList>
        <ActionListGroup>
          <ActionListItem>
            <Button variant="primary" id="single-group-next-button">
              Next
            </Button>
          </ActionListItem>
          <ActionListItem>
            <Button variant="secondary" id="single-group-back-button">
              Back
            </Button>
          </ActionListItem>
        </ActionListGroup>
      </ActionList>
      <br />
      With kebab
      <ActionList>
        <ActionListGroup>
          <ActionListItem>
            <Button variant="primary" id="single-group-next-button2">
              Next
            </Button>
          </ActionListItem>
          <ActionListItem>
            <Button variant="secondary" id="single-group-back-button2">
              Back
            </Button>
          </ActionListItem>
          <ActionListItem>
            <Dropdown
    onSelect={onSelect}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      onClick={onToggle}
      variant="plain"
      isExpanded={isOpen}
      aria-label="Action list single group kebab"
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
    isOpen={isOpen}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
  >
              <DropdownList>{dropdownItems}</DropdownList>
            </Dropdown>
          </ActionListItem>
        </ActionListGroup>
      </ActionList>
    </Fragment>;
};

export default ActionListSingleGroup;
