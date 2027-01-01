import React from "react";
import { Fragment, useState } from "react";
import { Hint } from "@patternfly/react-core/dist/esm/components/Hint/Hint.js";
import { HintBody } from "@patternfly/react-core/dist/esm/components/Hint/HintBody.js";
import { HintFooter } from "@patternfly/react-core/dist/esm/components/Hint/HintFooter.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const HintBasicWithoutTitle = () => {
  const [isOpen, setIsOpen] = useState(false);
  const onToggle = () => {
    setIsOpen(!isOpen);
  };
  const onSelect = () => {
    setIsOpen(!isOpen);
  };
  const actions = <Dropdown
    isOpen={isOpen}
    onSelect={onSelect}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      aria-label="Without title example kebab toggle"
      variant="plain"
      onClick={onToggle}
      isExpanded={isOpen}
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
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
        <Divider component="li" key="separator" />
        <DropdownItem value={4} key="separated action">
          Separated Action
        </DropdownItem>
        <DropdownItem value={5} key="separated link" to="#default-link6" onClick={(ev) => ev.preventDefault()}>
          Separated Link
        </DropdownItem>
      </DropdownList>
    </Dropdown>;
  return <Fragment>
      <Hint>
        <HintBody>
          Welcome to the new documentation experience.
          <Button variant="link" isInline>
            Learn more about the improved features.
          </Button>
        </HintBody>
      </Hint>
      <br />
      <Hint actions={actions}>
        <HintBody>
          Upgrade to Red Hat Smart Management to remediate all your systems across regions and geographies.
        </HintBody>
        <HintFooter>
          <Button variant="link" isInline>
            Try it for 90 days
          </Button>
        </HintFooter>
      </Hint>
    </Fragment>;
};

export default HintBasicWithoutTitle;
