import React from "react";
import { makeStyles, mergeClasses } from "@griffel/react";
import { Button, MenuButton } from "@fluentui/react-button";
import { Divider } from "@fluentui/react-divider";
import { Menu, MenuTrigger, MenuPopover, MenuList, MenuItem, MenuDivider } from "@fluentui/react-menu";
import { tokens } from "@fluentui/react-theme";
import { Overflow, OverflowItem, useIsOverflowGroupVisible, useIsOverflowItemVisible, useOverflowMenu } from "@fluentui/react-overflow";
const useStyles = makeStyles({
  container: {
    display: "flex",
    flexWrap: "nowrap",
    minWidth: 0,
    overflow: "hidden"
  },
  resizableArea: {
    minWidth: "200px",
    maxWidth: "800px",
    border: `2px solid ${tokens.colorBrandBackground}`,
    padding: "20px 10px 10px 10px",
    position: "relative",
    resize: "horizontal",
    "::after": {
      content: `'Resizable Area'`,
      position: "absolute",
      padding: "1px 4px 1px",
      top: "-2px",
      left: "-2px",
      fontFamily: "monospace",
      fontSize: "15px",
      fontWeight: 900,
      lineHeight: 1,
      letterSpacing: "1px",
      color: tokens.colorNeutralForegroundOnBrand,
      backgroundColor: tokens.colorBrandBackground
    }
  }
});
export const Dividers = () => {
  const styles = useStyles();
  return <Overflow padding={40}>
      <div className={mergeClasses(styles.container, styles.resizableArea)}>
        <OverflowItem id={"1"} groupId={"1"}>
          <Button>Item 1</Button>
        </OverflowItem>
        <OverflowGroupDivider groupId={"1"} />
        <OverflowItem id={"2"} groupId={"2"}>
          <Button>Item 2</Button>
        </OverflowItem>
        <OverflowGroupDivider groupId={"2"} />
        <OverflowItem id={"3"} groupId={"3"}>
          <Button>Item 3</Button>
        </OverflowItem>
        <OverflowItem id={"4"} groupId={"3"}>
          <Button>Item 4</Button>
        </OverflowItem>
        <OverflowGroupDivider groupId={"3"} />
        <OverflowItem id={"5"} groupId={"4"}>
          <Button>Item 5</Button>
        </OverflowItem>
        <OverflowItem id={"6"} groupId={"4"}>
          <Button>Item 6</Button>
        </OverflowItem>
        <OverflowItem id={"7"} groupId={"4"}>
          <Button>Item 7</Button>
        </OverflowItem>
        <OverflowGroupDivider groupId={"4"} />
        <OverflowItem id={"8"} groupId={"5"}>
          <Button>Item 8</Button>
        </OverflowItem>
        <OverflowMenu
    itemIds={["1", "divider-1", "2", "divider-2", "3", "4", "divider-3", "5", "6", "7", "divider-4", "8"]}
  />
      </div>
    </Overflow>;
};
const OverflowGroupDivider = (props) => {
  const isGroupVisible = useIsOverflowGroupVisible(props.groupId);
  if (isGroupVisible === "hidden") {
    return null;
  }
  return <Divider vertical appearance="brand" style={{ flexGrow: 0, paddingRight: "4px", paddingLeft: "4px" }} />;
};
const OverflowMenu = ({ itemIds }) => {
  const { ref, overflowCount, isOverflowing } = useOverflowMenu();
  if (!isOverflowing) {
    return null;
  }
  return <Menu>
      <MenuTrigger disableButtonEnhancement>
        <MenuButton ref={ref}>+{overflowCount} items</MenuButton>
      </MenuTrigger>

      <MenuPopover>
        <MenuList>
          {itemIds.map((i) => {
    if (typeof i === "string" && i.startsWith("divider")) {
      const groupId = i.split("-")[1];
      return <OverflowMenuDivider key={i} id={groupId} />;
    }
    return <OverflowMenuItem key={i} id={i} />;
  })}
        </MenuList>
      </MenuPopover>
    </Menu>;
};
const OverflowMenuItem = (props) => {
  const { id } = props;
  const isVisible = useIsOverflowItemVisible(id);
  if (isVisible) {
    return null;
  }
  return <MenuItem>Item {id}</MenuItem>;
};
const OverflowMenuDivider = (props) => {
  const isGroupVisible = useIsOverflowGroupVisible(props.id);
  if (isGroupVisible === "visible") {
    return null;
  }
  return <MenuDivider />;
};

export default Dividers;
