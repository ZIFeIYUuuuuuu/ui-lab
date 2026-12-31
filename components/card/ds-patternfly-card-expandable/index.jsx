import React from "react";
import { Fragment, useState } from "react";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { CardHeader } from "@patternfly/react-core/dist/esm/components/Card/CardHeader.js";
import { CardTitle } from "@patternfly/react-core/dist/esm/components/Card/CardTitle.js";
import { CardBody } from "@patternfly/react-core/dist/esm/components/Card/CardBody.js";
import { CardFooter } from "@patternfly/react-core/dist/esm/components/Card/CardFooter.js";
import { CardExpandableContent } from "@patternfly/react-core/dist/esm/components/Card/CardExpandableContent.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const CardExpandable = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isToggleRightAligned, setIsToggleRightAligned] = useState(false);
  const onSelect = () => {
    setIsOpen(!isOpen);
  };
  const onClick = (checked) => {
    setIsChecked(checked);
  };
  const onExpand = (event, id) => {
    console.log(id);
    setIsExpanded(!isExpanded);
  };
  const onRightAlign = () => {
    setIsToggleRightAligned(!isToggleRightAligned);
  };
  const dropdownItems = <>
      <DropdownItem key="action">Action</DropdownItem>
      {
    /* Prevent default onClick functionality for example purposes */
  }
      <DropdownItem key="link" to="#" onClick={(event) => event.preventDefault()}>
        Link
      </DropdownItem>
      <DropdownItem key="disabled action" isDisabled>
        Disabled Action
      </DropdownItem>
      <DropdownItem key="disabled link" isDisabled to="#" onClick={(event) => event.preventDefault()}>
        Disabled Link
      </DropdownItem>
      <Divider component="li" key="separator" />
      <DropdownItem key="separated action">Separated Action</DropdownItem>
      <DropdownItem key="separated link" to="#" onClick={(event) => event.preventDefault()}>
        Separated Link
      </DropdownItem>
    </>;
  const headerActions = <>
      <Dropdown
    onSelect={onSelect}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      isExpanded={isOpen}
      onClick={() => setIsOpen(!isOpen)}
      variant="plain"
      aria-label="Card expandable example kebab toggle"
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
    isOpen={isOpen}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
  >
        <DropdownList>{dropdownItems}</DropdownList>
      </Dropdown>
      <Checkbox
    isChecked={isChecked}
    onChange={(_event, checked) => onClick(checked)}
    aria-label="card checkbox example"
    id="check-4"
    name="check4"
  />
    </>;
  return <Fragment>
      <div style={{ marginBottom: "12px" }}>
        <Checkbox
    id={"isToggleRightAligned-1"}
    key={"isToggleRightAligned"}
    label={"isToggleRightAligned"}
    isChecked={isToggleRightAligned}
    onChange={onRightAlign}
  />
      </div>
      <Card id="expandable-card" isExpanded={isExpanded}>
        <CardHeader
    actions={{ actions: headerActions }}
    onExpand={onExpand}
    isToggleRightAligned={isToggleRightAligned}
    toggleButtonProps={{
      id: "toggle-button1",
      "aria-label": "Details",
      "aria-labelledby": "expandable-card-title toggle-button1",
      "aria-expanded": isExpanded
    }}
  >
          <CardTitle id="expandable-card-title">Title</CardTitle>
        </CardHeader>
        <CardExpandableContent>
          <CardBody>Body</CardBody>
          <CardFooter>Footer</CardFooter>
        </CardExpandableContent>
      </Card>
    </Fragment>;
};

export default CardExpandable;
