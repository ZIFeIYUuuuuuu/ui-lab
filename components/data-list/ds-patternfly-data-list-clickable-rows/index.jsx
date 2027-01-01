import React from "react";
import { Fragment, useState } from "react";
import { DataList } from "@patternfly/react-core/dist/esm/components/DataList/DataList.js";
import { DataListItem } from "@patternfly/react-core/dist/esm/components/DataList/DataListItem.js";
import { DataListCell } from "@patternfly/react-core/dist/esm/components/DataList/DataListCell.js";
import { DataListItemRow } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemRow.js";
import { DataListItemCells } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemCells.js";
import { DataListAction } from "@patternfly/react-core/dist/esm/components/DataList/DataListAction.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const DataListClickableRows = () => {
  const [isOpen1, setIsOpen1] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);
  const [selectedDataListItemId, setSelectedDataListItemId] = useState("");
  const onToggle1 = () => {
    setIsOpen1(!isOpen1);
  };
  const onSelect1 = () => {
    setIsOpen1(!isOpen1);
  };
  const onToggle2 = () => {
    setIsOpen2(!isOpen2);
  };
  const onSelect2 = () => {
    setIsOpen2(!isOpen2);
  };
  const onSelectDataListItem = (_event, id) => {
    setSelectedDataListItemId(id);
  };
  const handleInputChange = (_event, id) => {
    setSelectedDataListItemId(id);
  };
  return <Fragment>
      <DataList
    aria-label="clickable data list example"
    selectedDataListItemId={selectedDataListItemId}
    onSelectDataListItem={onSelectDataListItem}
    onSelectableRowChange={handleInputChange}
  >
        <DataListItem aria-labelledby="clickable-action-item1" id="item1">
          <DataListItemRow>
            <DataListItemCells
    dataListCells={[
      <DataListCell key="primary content">
                  <span id="clickable-action-item1">Single actionable Primary content</span>
                </DataListCell>,
      <DataListCell key="secondary content">Single actionable Secondary content</DataListCell>
    ]}
  />
            <DataListAction
    aria-labelledby="clickable-action-item1 clickable-action-action1"
    id="clickable-action-action1"
    aria-label="Actions"
  >
              <Dropdown
    popperProps={{ position: "right" }}
    onSelect={onSelect1}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      isExpanded={isOpen1}
      onClick={onToggle1}
      variant="plain"
      aria-label="Data list clickable rows example kebab toggle 1"
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
    isOpen={isOpen1}
    onOpenChange={(isOpen) => setIsOpen1(isOpen)}
  >
                <DropdownList>
                  <DropdownItem key="action">Action</DropdownItem>
                  {
    /* Prevent default onClick functionality for example
    purposes */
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
                </DropdownList>
              </Dropdown>
            </DataListAction>
          </DataListItemRow>
        </DataListItem>
        <DataListItem aria-labelledby="clickable-actions-item2" id="item2">
          <DataListItemRow>
            <DataListItemCells
    dataListCells={[
      <DataListCell key="primary content">
                  <span id="clickable-actions-item2">clickable actions Primary content</span>
                </DataListCell>,
      <DataListCell key="secondary content">clickable actions Secondary content</DataListCell>
    ]}
  />
            <DataListAction
    aria-labelledby="clickable-actions-item2 clickable-actions-action2"
    id="clickable-actions-action2"
    aria-label="Actions"
  >
              <Dropdown
    popperProps={{ position: "right" }}
    onSelect={onSelect2}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      isExpanded={isOpen2}
      onClick={onToggle2}
      variant="plain"
      aria-label="Data list clickable rows example kebab toggle 2"
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
    isOpen={isOpen2}
    onOpenChange={(isOpen) => setIsOpen2(isOpen)}
  >
                <DropdownList>
                  <DropdownItem key="action2">Action</DropdownItem>
                  {
    /* Prevent default onClick functionality for example
    purposes */
  }
                  <DropdownItem key="link2" to="#" onClick={(event) => event.preventDefault()}>
                    Link
                  </DropdownItem>
                  <DropdownItem key="disabled action2" isDisabled>
                    Disabled Action
                  </DropdownItem>
                  <DropdownItem key="disabled link2" isDisabled to="#" onClick={(event) => event.preventDefault()}>
                    Disabled Link
                  </DropdownItem>
                </DropdownList>
              </Dropdown>
            </DataListAction>
          </DataListItemRow>
        </DataListItem>
      </DataList>
    </Fragment>;
};

export default DataListClickableRows;
