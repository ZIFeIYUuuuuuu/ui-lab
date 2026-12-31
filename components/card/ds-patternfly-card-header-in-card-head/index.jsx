import React from "react";
import { useState } from "react";
import { Card } from "@patternfly/react-core/dist/esm/components/Card/Card.js";
import { CardHeader } from "@patternfly/react-core/dist/esm/components/Card/CardHeader.js";
import { CardTitle } from "@patternfly/react-core/dist/esm/components/Card/CardTitle.js";
import { CardBody } from "@patternfly/react-core/dist/esm/components/Card/CardBody.js";
import { CardFooter } from "@patternfly/react-core/dist/esm/components/Card/CardFooter.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const CardTitleInHeader = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const onSelect = () => {
    setIsOpen(!isOpen);
  };
  const onClick = (checked) => {
    setIsChecked(checked);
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
      aria-label="Card title inline with images and actions example kebab toggle"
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
    id="check-2"
    name="check2"
  />
    </>;
  return <Card>
      <CardHeader actions={{ actions: headerActions }}>
        <CardTitle>
          This is a really really really really really really really really really really long header
        </CardTitle>
      </CardHeader>
      <CardBody>Body</CardBody>
      <CardFooter>Footer</CardFooter>
    </Card>;
};

export default CardTitleInHeader;
