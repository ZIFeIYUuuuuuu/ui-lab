import React from "react";
import { useState } from "react";
import { Content } from "@patternfly/react-core/dist/esm/components/Content/Content.js";
import { DataList } from "@patternfly/react-core/dist/esm/components/DataList/DataList.js";
import { DataListItem } from "@patternfly/react-core/dist/esm/components/DataList/DataListItem.js";
import { DataListCell } from "@patternfly/react-core/dist/esm/components/DataList/DataListCell.js";
import { DataListCheck } from "@patternfly/react-core/dist/esm/components/DataList/DataListCheck.js";
import { DataListAction } from "@patternfly/react-core/dist/esm/components/DataList/DataListAction.js";
import { DataListToggle } from "@patternfly/react-core/dist/esm/components/DataList/DataListToggle.js";
import { DataListContent } from "@patternfly/react-core/dist/esm/components/DataList/DataListContent.js";
import { DataListItemCells } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemCells.js";
import { DataListItemRow } from "@patternfly/react-core/dist/esm/components/DataList/DataListItemRow.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const DataListWidthModifiers = () => {
  const [show, setShow] = useState(true);
  const [isOpen1, setIsOpen1] = useState(false);
  const [isOpen2, setIsOpen2] = useState(false);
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
  return <>
      <div key="example-1">
        <Content>
          <h4>Default fitting - example 1</h4>
        </Content>
        <DataList aria-label="Width modifier data list example 1">
          <DataListItem aria-labelledby="width-ex1-item1">
            <DataListItemRow>
              <DataListCheck id="check-width-ex1-item1" aria-labelledby="width-ex1-item1" name="width-ex1-item1" />
              <DataListItemCells
    dataListCells={[
      <DataListCell key="default">
                    <b id="width-ex1-item1">default</b>
                    <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit.</p>
                  </DataListCell>,
      <DataListCell key="default2">
                    <b>default</b>
                    <p>
                      Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut
                      labore et dolore magna aliqua.
                    </p>
                  </DataListCell>
    ]}
  />
            </DataListItemRow>
          </DataListItem>
        </DataList>
      </div>
      <div key="example-2">
        <Content>
          <h4>Flex modifiers - example 2</h4>
        </Content>
        <DataList aria-label="Width modifier data list example 2">
          <DataListItem aria-labelledby="width-ex2-item1">
            <DataListItemRow>
              <DataListCheck id="check-width-ex2-item1" aria-labelledby="width-ex2-item1" name="width-ex2-item1" />
              <DataListItemCells
    dataListCells={[
      <DataListCell width={2} key="width 2">
                    <b id="width-ex2-item1">width 2</b>
                    <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt.</p>
                  </DataListCell>,
      <DataListCell width={4} key="width 4">
                    <b>width 4</b>
                    <p>Lorem ipsum dolor sit amet.</p>
                  </DataListCell>
    ]}
  />
              <DataListAction
    aria-labelledby="width-ex2-item1 width-ex2-action1"
    id="width-ex2-action1"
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
      aria-label="Data list width modifiers example kebab toggle 1"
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
                    <DropdownItem
    key="disabled link"
    isDisabled
    to="#"
    onClick={(event) => event.preventDefault()}
  >
                      Disabled Link
                    </DropdownItem>
                  </DropdownList>
                </Dropdown>
              </DataListAction>
            </DataListItemRow>
          </DataListItem>
        </DataList>
      </div>
      <div key="example-3">
        <Content>
          <h4>Flex modifiers - example 3</h4>
        </Content>
        <DataList aria-label="Width modifier data list example 3">
          <DataListItem aria-labelledby="width-ex3-item1" isExpanded={show}>
            <DataListItemRow>
              <DataListToggle
    isExpanded={show}
    id="width-ex3-toggle1"
    aria-controls="width-ex3-expand1"
    onClick={() => setShow(!show)}
  />
              <DataListCheck id="check-width-ex3-item1" aria-labelledby="width-ex3-item1" name="width-ex3-item1" />
              <DataListItemCells
    dataListCells={[
      <DataListCell width={5} key="width 5">
                    <b id="width-ex3-item1">width 5</b>
                    <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit.</p>
                  </DataListCell>,
      <DataListCell width={2} key="width 2">
                    <b>width 2</b>
                    <p>Lorem ipsum dolor sit amet, consectetur adipisicing elit.</p>
                  </DataListCell>,
      <DataListCell key="default">default</DataListCell>
    ]}
  />
              <DataListAction
    aria-labelledby="width-ex3-item1 width-ex3-action1"
    id="width-ex3-action1"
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
      aria-label="Data list width modifiers example kebab toggle 2"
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
                    <DropdownItem
    key="disabled link2"
    isDisabled
    to="#"
    onClick={(event) => event.preventDefault()}
  >
                      Disabled Link
                    </DropdownItem>
                  </DropdownList>
                </Dropdown>
              </DataListAction>
            </DataListItemRow>
            <DataListContent aria-label="Primary Content Details" id="width-ex3-expand1" isHidden={!show}>
              <p>
                Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et
                dolore magna aliqua.
              </p>
            </DataListContent>
          </DataListItem>
        </DataList>
      </div>
    </>;
};

export default DataListWidthModifiers;
