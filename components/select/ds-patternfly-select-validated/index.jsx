import React from "react";
import { Fragment, useState } from "react";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { MenuToggle, MenuToggleStatus } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
export const SelectValidated = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("Select a value");
  const [status, setStatus] = useState();
  const onToggleClick = () => {
    setIsOpen(!isOpen);
  };
  const onSelect = (_event, value) => {
    console.log("selected", value);
    setSelected(value);
    setStatus(value.toLowerCase());
    setIsOpen(false);
  };
  const toggle = (toggleRef) => <MenuToggle
    aria-haspopup="listbox"
    ref={toggleRef}
    onClick={onToggleClick}
    isExpanded={isOpen}
    style={{
      width: "200px"
    }}
    status={status}
  >
      {selected}
    </MenuToggle>;
  return <Fragment>
      <Select
    id="single-select"
    isOpen={isOpen}
    selected={selected}
    onSelect={onSelect}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
    toggle={toggle}
    shouldFocusToggleOnSelect
  >
        <SelectList>
          <SelectOption value="Success">Success</SelectOption>
          <SelectOption value="Warning">Warning</SelectOption>
          <SelectOption value="Danger">Danger</SelectOption>
        </SelectList>
      </Select>
      {(status === MenuToggleStatus.warning || status === MenuToggleStatus.danger) && <HelperText isLiveRegion>
          <HelperTextItem variant={status === MenuToggleStatus.warning ? "warning" : "error"}>
            {status === MenuToggleStatus.warning && "Warning text that explains the issue."}
            {status === MenuToggleStatus.danger && "Danger text that explains the issue."}
          </HelperTextItem>
        </HelperText>}
    </Fragment>;
};

export default SelectValidated;
