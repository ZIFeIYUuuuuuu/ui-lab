import React from "react";
import { Fragment, useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { Toolbar } from "@patternfly/react-core/dist/esm/components/Toolbar/Toolbar.js";
import { ToolbarItem } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarItem.js";
import { ToolbarContent } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarContent.js";
import { ToolbarFilter } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarFilter.js";
import { ToolbarToggleGroup } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarToggleGroup.js";
import { ToolbarGroup } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarGroup.js";
import { Badge } from "@patternfly/react-core/dist/esm/components/Badge/Badge.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import RhUiFilterFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-filter-fill-icon";
import EditIcon from "@patternfly/react-icons/dist/esm/icons/edit-icon";
import RhUiCopyFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-copy-fill-icon";
import RhUiSyncIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-sync-icon";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const ToolbarWithFilters = () => {
  const [inputValue, setInputValue] = useState("");
  const [isStatusExpanded, setIsStatusExpanded] = useState(false);
  const [isRiskExpanded, setIsRiskExpanded] = useState(false);
  const [filters, setFilters] = useState({
    risk: ["Low"],
    status: ["New", "Pending"]
  });
  const [isKebabOpen, setIsKebabOpen] = useState(false);
  const onInputChange = (newValue) => {
    setInputValue(newValue);
  };
  const onSelect = (type, event, selection) => {
    const checked = event.target.checked;
    setFilters((prev) => {
      const prevSelections = prev[type];
      return {
        ...prev,
        [type]: checked ? [...prevSelections, selection] : prevSelections.filter((value) => value !== selection)
      };
    });
  };
  const onStatusSelect = (event, selection) => {
    onSelect("status", event, selection);
  };
  const onRiskSelect = (event, selection) => {
    onSelect("risk", event, selection);
  };
  const onDelete = (type, id) => {
    if (type === "Risk") {
      setFilters({ risk: filters.risk.filter((fil) => fil !== id), status: filters.status });
    } else if (type === "Status") {
      setFilters({ risk: filters.risk, status: filters.status.filter((fil) => fil !== id) });
    } else {
      setFilters({ risk: [], status: [] });
    }
  };
  const onDeleteGroup = (type) => {
    if (type === "Risk") {
      setFilters({ risk: [], status: filters.status });
    } else if (type === "Status") {
      setFilters({ risk: filters.risk, status: [] });
    }
  };
  const onStatusToggle = () => {
    setIsStatusExpanded(!isStatusExpanded);
  };
  const onRiskToggle = () => {
    setIsRiskExpanded(!isRiskExpanded);
  };
  const onKebabToggle = () => {
    setIsKebabOpen(!isKebabOpen);
  };
  const statusMenuItems = <SelectList>
      <SelectOption hasCheckbox key="statusNew" value="New" isSelected={filters.status.includes("New")}>
        New
      </SelectOption>
      <SelectOption hasCheckbox key="statusPending" value="Pending" isSelected={filters.status.includes("Pending")}>
        Pending
      </SelectOption>
      <SelectOption hasCheckbox key="statusRunning" value="Running" isSelected={filters.status.includes("Running")}>
        Running
      </SelectOption>
      <SelectOption
    hasCheckbox
    key="statusCancelled"
    value="Cancelled"
    isSelected={filters.status.includes("Cancelled")}
  >
        Cancelled
      </SelectOption>
    </SelectList>;
  const riskMenuItems = <SelectList>
      <SelectOption hasCheckbox key="riskLow" value="Low" isSelected={filters.risk.includes("Low")}>
        Low
      </SelectOption>
      <SelectOption hasCheckbox key="riskMedium" value="Medium" isSelected={filters.risk.includes("Medium")}>
        Medium
      </SelectOption>
      <SelectOption hasCheckbox key="riskHigh" value="High" isSelected={filters.risk.includes("High")}>
        High
      </SelectOption>
    </SelectList>;
  const toggleGroupItems = <Fragment>
      <ToolbarItem>
        <SearchInput
    aria-label="With filters example search input"
    onChange={(_event, value) => onInputChange(value)}
    value={inputValue}
    onClear={() => {
      onInputChange("");
    }}
  />
      </ToolbarItem>
      <ToolbarGroup variant="filter-group">
        <ToolbarFilter
    labels={filters.status}
    deleteLabel={(category, label) => onDelete(category, label)}
    deleteLabelGroup={(category) => onDeleteGroup(category)}
    categoryName="Status"
  >
          <Select
    aria-label="Status"
    role="menu"
    toggle={(toggleRef) => <MenuToggle
      aria-haspopup="listbox"
      ref={toggleRef}
      onClick={onStatusToggle}
      isExpanded={isStatusExpanded}
      style={{
        width: "140px"
      }}
    >
                Status
                {filters.status.length > 0 && <Badge isRead>{filters.status.length}</Badge>}
              </MenuToggle>}
    onSelect={onStatusSelect}
    selected={filters.status}
    isOpen={isStatusExpanded}
    onOpenChange={(isOpen) => setIsStatusExpanded(isOpen)}
  >
            {statusMenuItems}
          </Select>
        </ToolbarFilter>
        <ToolbarFilter
    labels={filters.risk}
    deleteLabel={(category, label) => onDelete(category, label)}
    categoryName="Risk"
  >
          <Select
    aria-label="Risk"
    role="menu"
    toggle={(toggleRef) => <MenuToggle
      aria-haspopup="listbox"
      ref={toggleRef}
      onClick={onRiskToggle}
      isExpanded={isRiskExpanded}
      style={{
        width: "140px"
      }}
    >
                Risk
                {filters.risk.length > 0 && <Badge isRead>{filters.risk.length}</Badge>}
              </MenuToggle>}
    onSelect={onRiskSelect}
    selected={filters.risk}
    isOpen={isRiskExpanded}
    onOpenChange={(isOpen) => setIsRiskExpanded(isOpen)}
  >
            {riskMenuItems}
          </Select>
        </ToolbarFilter>
      </ToolbarGroup>
    </Fragment>;
  const toolbarItems = <Fragment>
      <ToolbarToggleGroup toggleIcon={<RhUiFilterFillIcon />} breakpoint="xl">
        {toggleGroupItems}
      </ToolbarToggleGroup>
      <ToolbarGroup variant="action-group-plain">
        <ToolbarItem>
          <Button variant="plain" aria-label="edit" icon={<EditIcon />} />
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="plain" aria-label="clone" icon={<RhUiCopyFillIcon />} />
        </ToolbarItem>
        <ToolbarItem>
          <Button variant="plain" aria-label="sync" icon={<RhUiSyncIcon />} />
        </ToolbarItem>
      </ToolbarGroup>
      <ToolbarItem>
        <Dropdown
    popperProps={{ position: "right" }}
    isOpen={isKebabOpen}
    onOpenChange={(isOpen) => setIsKebabOpen(isOpen)}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      isExpanded={isKebabOpen}
      onClick={onKebabToggle}
      variant="plain"
      aria-label="Toolbar with filters example kebab toggle"
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
  >
          <DropdownList>
            <DropdownItem>Action</DropdownItem>
            <DropdownItem
    to="#default-link2"
    onClick={(ev) => ev.preventDefault()}
  >
              Link
            </DropdownItem>
            <DropdownItem isDisabled>Disabled Action</DropdownItem>
            <DropdownItem isDisabled to="#default-link4">
              Disabled Link
            </DropdownItem>
          </DropdownList>
        </Dropdown>
      </ToolbarItem>
    </Fragment>;
  return <Toolbar
    id="toolbar-with-filter"
    className="pf-m-toggle-group-container"
    collapseListedFiltersBreakpoint="xl"
    clearAllFilters={() => onDelete("", "")}
  >
      <ToolbarContent>{toolbarItems}</ToolbarContent>
    </Toolbar>;
};

export default ToolbarWithFilters;
