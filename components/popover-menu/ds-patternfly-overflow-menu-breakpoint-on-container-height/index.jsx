import React from "react";
import { useRef, useState } from "react";
import { OverflowMenu } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenu.js";
import { OverflowMenuControl } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuControl.js";
import { OverflowMenuContent } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuContent.js";
import { OverflowMenuGroup } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuGroup.js";
import { OverflowMenuItem } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuItem.js";
import { OverflowMenuDropdownItem } from "@patternfly/react-core/dist/esm/components/OverflowMenu/OverflowMenuDropdownItem.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { Slider } from "@patternfly/react-core/dist/esm/components/Slider/Slider.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
export const OverflowMenuBreakpointOnContainerHeight = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [containerHeight, setContainerHeight] = useState(100);
  const containerRef = useRef(null);
  const onToggle = () => {
    setIsOpen(!isOpen);
  };
  const onSelect = () => {
    setIsOpen(!isOpen);
  };
  const onChange = (_event, value) => {
    setContainerHeight(value);
  };
  const containerStyles = {
    height: `${containerHeight}%`,
    padding: "1rem",
    borderWidth: "2px",
    borderStyle: "dashed"
  };
  const dropdownItems = [
    <OverflowMenuDropdownItem itemId={0} key="item1" isShared>
      Item 1
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={1} key="item2" isShared>
      Item 2
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={2} key="item3" isShared>
      Item 3
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={3} key="item4" isShared>
      Item 4
    </OverflowMenuDropdownItem>,
    <OverflowMenuDropdownItem itemId={4} key="item5" isShared>
      Item 5
    </OverflowMenuDropdownItem>
  ];
  return <>
      <span id="overflowMenu-hasBreakpointOnContainer-height-slider-label">Current container height</span>:{" "}
      {containerHeight}%
      <Slider
    value={containerHeight}
    onChange={onChange}
    max={100}
    min={20}
    step={20}
    showTicks
    showBoundaries={false}
    aria-labelledby="overflowMenu-hasBreakpointOnContainer-height-slider-label"
  />
      <div style={{ height: "100%" }}>
        <div ref={containerRef} id="height-breakpoint-reference-container" style={containerStyles}>
          <OverflowMenu breakpointReference={containerRef} breakpoint="md" isVertical>
            <OverflowMenuContent>
              <OverflowMenuItem>Item 1</OverflowMenuItem>
              <OverflowMenuItem>Item 2</OverflowMenuItem>
              <OverflowMenuGroup>
                <OverflowMenuItem>Item 3</OverflowMenuItem>
                <OverflowMenuItem>Item 4</OverflowMenuItem>
                <OverflowMenuItem>Item 5</OverflowMenuItem>
              </OverflowMenuGroup>
            </OverflowMenuContent>
            <OverflowMenuControl>
              <Dropdown
    onSelect={onSelect}
    toggle={(toggleRef) => <MenuToggle
      ref={toggleRef}
      aria-label="Height breakpoint on container example overflow menu"
      variant="plain"
      onClick={onToggle}
      isExpanded={isOpen}
      icon={<RhUiEllipsisVerticalFillIcon />}
    />}
    isOpen={isOpen}
    onOpenChange={(isOpen2) => setIsOpen(isOpen2)}
  >
                <DropdownList>{dropdownItems}</DropdownList>
              </Dropdown>
            </OverflowMenuControl>
          </OverflowMenu>
        </div>
      </div>
    </>;
};

export default OverflowMenuBreakpointOnContainerHeight;
