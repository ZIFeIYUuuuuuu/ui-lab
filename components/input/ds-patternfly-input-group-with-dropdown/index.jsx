import React from "react";
import { Fragment, useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { InputGroup } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroup.js";
import { InputGroupItem } from "@patternfly/react-core/dist/esm/components/InputGroup/InputGroupItem.js";
import { TextInput } from "@patternfly/react-core/dist/esm/components/TextInput/TextInput.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
export const InputGroupWithDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const onToggle = () => {
    setIsOpen(!isOpen);
  };
  const onSelect = () => {
    setIsOpen(false);
  };
  return <Fragment>
      <InputGroup>
        <InputGroupItem>
          <Dropdown
    isOpen={isOpen}
    onSelect={onSelect}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    toggle={(toggleRef) => <MenuToggle ref={toggleRef} onClick={onToggle} isExpanded={isOpen}>
                Dropdown
              </MenuToggle>}
  >
            <DropdownList>
              <DropdownItem value={0} key="option1">
                Option 1
              </DropdownItem>
              <DropdownItem value={1} key="option2">
                Option 2
              </DropdownItem>
              <DropdownItem value={2} key="option3">
                Option 3
              </DropdownItem>
            </DropdownList>
          </Dropdown>
        </InputGroupItem>
        <InputGroupItem isFill>
          <TextInput id="textInput-with-dropdown" aria-label="input with dropdown and button" />
        </InputGroupItem>
        <InputGroupItem>
          <Button id="inputDropdownButton1" variant="control">
            Button
          </Button>
        </InputGroupItem>
      </InputGroup>
    </Fragment>;
};

export default InputGroupWithDropdown;
