import React from "react";
import { Fragment, useState } from "react";
import { Button, ButtonVariant } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import { Pagination } from "@patternfly/react-core/dist/esm/components/Pagination/Pagination.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { MenuToggleCheckbox } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggleCheckbox.js";
import { OverflowMenu } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenu.js";
import { OverflowMenuContent } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuContent.js";
import { OverflowMenuControl } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuControl.js";
import { OverflowMenuGroup } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuGroup.js";
import { OverflowMenuItem } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuItem.js";
import { Toolbar } from "@patternfly/react-core/dist/esm/components/Toolbar/Toolbar.js";
import { ToolbarContent } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarContent.js";
import { ToolbarToggleGroup } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarToggleGroup.js";
import { ToolbarItem } from "@patternfly/react-core/dist/esm/components/Toolbar/ToolbarItem.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
import RhUiFilterFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-filter-fill-icon";
export const ToolbarStacked = () => {
  const resourceOptions = ["All resources", "Deployment", "Pod"];
  const statusOptions = ["New", "Pending", "Running", "Cancelled"];
  const [kebabIsOpen, setKebabIsOpen] = useState(false);
  const [resourceIsExpanded, setResourceIsExpanded] = useState(false);
  const [resourceSelected, setResourceSelected] = useState("");
  const [statusIsExpanded, setStatusIsExpanded] = useState(false);
  const [statusSelected, setStatusSelected] = useState("");
  const [isSplitButtonDropdownOpen, setIsSplitButtonDropdownOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const onKebabToggle = () => {
    setKebabIsOpen(!kebabIsOpen);
  };
  const onResourceToggle = () => {
    setResourceIsExpanded(!resourceIsExpanded);
  };
  const onResourceSelect = (_event, selection) => {
    setResourceSelected(selection);
    setResourceIsExpanded(false);
  };
  const onResourceSelectDropdown = () => {
    setResourceIsExpanded(false);
  };
  const onStatusToggle = () => {
    setStatusIsExpanded(!statusIsExpanded);
  };
  const onStatusSelect = (_event, selection) => {
    setStatusSelected(selection);
    setStatusIsExpanded(false);
  };
  const onSetPage = (_event, pageNumber) => {
    setPage(pageNumber);
  };
  const onPerPageSelect = (_event, perPage2, page2) => {
    setPage(page2);
    setPerPage(perPage2);
  };
  const onSplitButtonToggle = () => {
    setIsSplitButtonDropdownOpen(!isSplitButtonDropdownOpen);
  };
  const onSplitButtonSelect = () => {
    setIsSplitButtonDropdownOpen(!isSplitButtonDropdownOpen);
  };
  const dropdownItems = <>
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
    </>;
  const splitButtonDropdownItems = <>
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
    </>;
  const toggleGroupItems = <Fragment>
      <ToolbarItem variant="label" id="stacked-example-resource-select">
        Resource
      </ToolbarItem>
      <ToolbarItem>
        <Select
    toggle={(toggleRef) => <MenuToggle
      aria-haspopup="listbox"
      ref={toggleRef}
      onClick={() => onResourceToggle()}
      isExpanded={resourceIsExpanded}
      style={{
        width: "150px"
      }}
    >
              {resourceSelected || "Resource"}
            </MenuToggle>}
    onSelect={onResourceSelect}
    selected={resourceSelected}
    onOpenChange={(isOpen) => setResourceIsExpanded(isOpen)}
    isOpen={resourceIsExpanded}
    aria-labelledby="stacked-example-resource-select"
  >
          <SelectList>
            {resourceOptions.map((option, index) => <SelectOption key={index} value={option}>
                {option}
              </SelectOption>)}
          </SelectList>
        </Select>
      </ToolbarItem>
      <ToolbarItem variant="label" id="stacked-example-status-select">
        Status
      </ToolbarItem>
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
    </Fragment>;
  const firstRowItems = <Fragment>
      <Toolbar>
        <ToolbarContent>
          <ToolbarToggleGroup variant="label-group" toggleIcon={<RhUiFilterFillIcon />} breakpoint="lg">
            {toggleGroupItems}
          </ToolbarToggleGroup>
          <ToolbarItem>
            <OverflowMenu breakpoint="xl">
              <OverflowMenuContent>
                <OverflowMenuGroup groupType="button">
                  <OverflowMenuItem>
                    <Button variant={ButtonVariant.primary}>Primary</Button>
                  </OverflowMenuItem>
                  <OverflowMenuItem>
                    <Button variant={ButtonVariant.secondary}>Secondary</Button>
                  </OverflowMenuItem>
                </OverflowMenuGroup>
              </OverflowMenuContent>
              <OverflowMenuControl hasAdditionalOptions>
                <Dropdown
    onSelect={onResourceSelectDropdown}
    onOpenChange={(isOpen) => setKebabIsOpen(isOpen)}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      aria-label="Kebab overflow menu"
      variant="plain"
      onClick={onKebabToggle}
      isExpanded={kebabIsOpen}
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
    isOpen={kebabIsOpen}
  >
                  <DropdownList>{dropdownItems}</DropdownList>
                </Dropdown>
              </OverflowMenuControl>
            </OverflowMenu>
          </ToolbarItem>
        </ToolbarContent>
      </Toolbar>
    </Fragment>;
  const secondRowItems = <Fragment>
      <Toolbar>
        <ToolbarContent>
          <ToolbarItem>
            <Dropdown
    onSelect={onSplitButtonSelect}
    isOpen={isSplitButtonDropdownOpen}
    onOpenChange={(isOpen) => setIsSplitButtonDropdownOpen(isOpen)}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      isExpanded={isSplitButtonDropdownOpen}
      onClick={onSplitButtonToggle}
      aria-label="Toolbar stacked example split toggle"
      splitButtonItems={[
        <MenuToggleCheckbox
          key="toolbar-stacked-split-button-checkbox-1"
          id="toolbar-stacked-split-button-checkbox-1"
          aria-label="Select all"
        />
      ]}
    />}
  >
              <DropdownList>{splitButtonDropdownItems}</DropdownList>
            </Dropdown>
          </ToolbarItem>
          <ToolbarItem variant="pagination" align={{ default: "alignEnd" }}>
            <Pagination
    itemCount={37}
    perPage={perPage}
    page={page}
    onSetPage={onSetPage}
    widgetId="pagination-options-menu-top"
    onPerPageSelect={onPerPageSelect}
  />
          </ToolbarItem>
        </ToolbarContent>
      </Toolbar>
    </Fragment>;
  return <Fragment>
      {firstRowItems}
      <Divider />
      {secondRowItems}
    </Fragment>;
};

export default ToolbarStacked;
