import React from "react";
import { Fragment, useState } from "react";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Toolbar } from "@patternfly/react-core/dist/esm/components/Toolbar/Toolbar.js";
import { ToolbarItem } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarItem.js";
import { ToolbarContent } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarContent.js";
import { ToolbarToggleGroup } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarToggleGroup.js";
import { ToolbarGroup } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarGroup.js";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import RhUiFilterFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-filter-fill-icon";
export const ToolbarComponentManagedToggleGroup = () => {
  const [inputValue, setInputValue] = useState("");
  const [statusIsExpanded, setStatusIsExpanded] = useState(false);
  const [statusSelected, setStatusSelected] = useState("");
  const [riskIsExpanded, setRiskIsExpanded] = useState(false);
  const [riskSelected, setRiskSelected] = useState("");
  const statusOptions = ["New", "Pending", "Running", "Cancelled"];
  const riskOptions = ["Risk", "Low", "Medium", "High"];
  const onInputChange = (newValue) => {
    setInputValue(newValue);
  };
  const onStatusToggle = () => {
    setStatusIsExpanded(!statusIsExpanded);
  };
  const onStatusSelect = (_event, selection) => {
    setStatusSelected(selection);
    setStatusIsExpanded(false);
  };
  const onRiskToggle = () => {
    setRiskIsExpanded(!riskIsExpanded);
  };
  const onRiskSelect = (_event, selection) => {
    setRiskSelected(selection);
    setRiskIsExpanded(false);
  };
  const toggleGroupItems = <Fragment>
      <ToolbarItem>
        <SearchInput
    aria-label="Component toggle groups example search input"
    onChange={(_event, value) => onInputChange(value)}
    value={inputValue}
    onClear={() => {
      onInputChange("");
    }}
  />
      </ToolbarItem>
      <ToolbarGroup variant="filter-group">
        <ToolbarItem>
          <Select
    toggle={(toggleRef) => <MenuToggle
      aria-haspopup="listbox"
      ref={toggleRef}
      onClick={() => onStatusToggle()}
      isExpanded={statusIsExpanded}
      style={{
        width: "150px"
      }}
    >
                {statusSelected || "Status"}
              </MenuToggle>}
    onSelect={onStatusSelect}
    onOpenChange={(isOpen) => setStatusIsExpanded(isOpen)}
    selected={statusSelected}
    isOpen={statusIsExpanded}
  >
            <SelectList>
              {statusOptions.map((option, index) => <SelectOption key={index} value={option}>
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
      onClick={() => onRiskToggle()}
      isExpanded={riskIsExpanded}
      style={{
        width: "120px"
      }}
    >
                {riskSelected || "Risk"}
              </MenuToggle>}
    onSelect={onRiskSelect}
    selected={riskSelected}
    isOpen={riskIsExpanded}
    onOpenChange={(isOpen) => setRiskIsExpanded(isOpen)}
  >
            <SelectList>
              {riskOptions.map((option, index) => <SelectOption key={index} value={option}>
                  {option}
                </SelectOption>)}
            </SelectList>
          </Select>
        </ToolbarItem>
      </ToolbarGroup>
    </Fragment>;
  const items = <ToolbarToggleGroup toggleIcon={<RhUiFilterFillIcon />} breakpoint="xl">
      {toggleGroupItems}
    </ToolbarToggleGroup>;
  return <Toolbar id="toolbar-component-managed-toggle-groups" className="pf-m-toggle-group-container">
      <ToolbarContent>{items}</ToolbarContent>
    </Toolbar>;
};

export default ToolbarComponentManagedToggleGroup;
