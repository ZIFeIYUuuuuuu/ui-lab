import React from "react";
import { Fragment, useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Toolbar } from "@patternfly/react-core/dist/esm/components/Toolbar/Toolbar.js";
import { ToolbarContent } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarContent.js";
import { ToolbarGroup } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarGroup.js";
import { ToolbarItem } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarItem.js";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import EditIcon from "@patternfly/react-icons/dist/esm/icons/edit-icon";
import RhUiCopyFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-copy-fill-icon";
import RhUiSyncIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-sync-icon";
export const ToolbarGroups = () => {
  const firstOptions = ["A", "B", "C"];
  const secondOptions = ["1", "2", "3"];
  const thirdOptions = ["I", "II", "III"];
  const [firstIsExpanded, setFirstIsExpanded] = useState(false);
  const [firstSelected, setFirstSelected] = useState("");
  const [secondIsExpanded, setSecondIsExpanded] = useState(false);
  const [secondSelected, setSecondSelected] = useState("");
  const [thirdIsExpanded, setThirdIsExpanded] = useState(false);
  const [thirdSelected, setThirdSelected] = useState("");
  const onToggle = (filterName) => {
    switch (filterName) {
      case "first":
        setFirstIsExpanded(!firstIsExpanded);
        break;
      case "second":
        setSecondIsExpanded(!secondIsExpanded);
        break;
      case "third":
        setThirdIsExpanded(!thirdIsExpanded);
        break;
    }
  };
  const onFirstSelect = (_event, selection) => {
    setFirstSelected(selection);
    setFirstIsExpanded(false);
  };
  const onSecondSelect = (_event, selection) => {
    setSecondSelected(selection);
    setSecondIsExpanded(false);
  };
  const onThirdSelect = (_event, selection) => {
    setThirdSelected(selection);
    setThirdIsExpanded(false);
  };
  const filterGroupItems = <Fragment>
      <ToolbarItem>
        <Select
    toggle={(toggleRef) => <MenuToggle
      aria-haspopup="listbox"
      ref={toggleRef}
      onClick={() => onToggle("first")}
      isExpanded={firstIsExpanded}
      style={{
        width: "88px"
      }}
    >
              {firstSelected || "First"}
            </MenuToggle>}
    onSelect={onFirstSelect}
    onOpenChange={(isOpen) => setFirstIsExpanded(isOpen)}
    selected={firstSelected}
    isOpen={firstIsExpanded}
  >
          <SelectList>
            {firstOptions.map((option, index) => <SelectOption key={index} value={option}>
                {option}
              </SelectOption>)}
          </SelectList>
        </Select>
      </ToolbarItem>
      <ToolbarItem>
        <Select
    toggle={(toggleRef) => <MenuToggle
      aria-haspopup="listbox"
      ref={toggleRef}
      onClick={() => onToggle("second")}
      isExpanded={secondIsExpanded}
      style={{
        width: "120px"
      }}
    >
              {secondSelected || "Second"}
            </MenuToggle>}
    onSelect={onSecondSelect}
    selected={secondSelected}
    onOpenChange={(isOpen) => setSecondIsExpanded(isOpen)}
    isOpen={secondIsExpanded}
  >
          <SelectList>
            {secondOptions.map((option, index) => <SelectOption key={index} value={option}>
                {option}
              </SelectOption>)}
          </SelectList>
        </Select>
      </ToolbarItem>
      <ToolbarItem>
        <Select
    toggle={(toggleRef) => <MenuToggle
      aria-haspopup="listbox"
      ref={toggleRef}
      onClick={() => onToggle("third")}
      isExpanded={thirdIsExpanded}
      style={{
        width: "96px"
      }}
    >
              {thirdSelected || "Third"}
            </MenuToggle>}
    onSelect={onThirdSelect}
    selected={thirdSelected}
    onOpenChange={(isOpen) => setThirdIsExpanded(isOpen)}
    isOpen={thirdIsExpanded}
  >
          <SelectList>
            {thirdOptions.map((option, index) => <SelectOption key={index} value={option}>
                {option}
              </SelectOption>)}
          </SelectList>
        </Select>
      </ToolbarItem>
    </Fragment>;
  const iconButtonGroupItems = <Fragment>
      <ToolbarItem>
        <Button variant="plain" aria-label="edit" icon={<EditIcon />} />
      </ToolbarItem>
      <ToolbarItem>
        <Button variant="plain" aria-label="clone" icon={<RhUiCopyFillIcon />} />
      </ToolbarItem>
      <ToolbarItem>
        <Button variant="plain" aria-label="sync" icon={<RhUiSyncIcon />} />
      </ToolbarItem>
    </Fragment>;
  const buttonGroupItems = <Fragment>
      <ToolbarItem>
        <Button variant="primary">Action</Button>
      </ToolbarItem>
      <ToolbarItem>
        <Button variant="secondary">Secondary</Button>
      </ToolbarItem>
      <ToolbarItem>
        <Button variant="tertiary">Tertiary</Button>
      </ToolbarItem>
    </Fragment>;
  const items = <Fragment>
      <ToolbarGroup variant="filter-group">{filterGroupItems}</ToolbarGroup>
      <ToolbarGroup variant="action-group-plain">{iconButtonGroupItems}</ToolbarGroup>
      <ToolbarGroup variant="action-group">{buttonGroupItems}</ToolbarGroup>
    </Fragment>;
  return <Toolbar id="toolbar-group-types">
      <ToolbarContent>{items}</ToolbarContent>
    </Toolbar>;
};

export default ToolbarGroups;
