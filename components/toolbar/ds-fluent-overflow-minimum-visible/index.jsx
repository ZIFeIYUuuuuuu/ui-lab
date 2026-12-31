import React from "react";
import { makeStyles, mergeClasses } from "@griffel/react";
import { Button, MenuButton } from "@fluentui/react-button";
import { Menu, MenuTrigger, MenuPopover, MenuList, MenuItem } from "@fluentui/react-menu";
import { tokens } from "@fluentui/react-theme";
import { Overflow, OverflowItem, useIsOverflowItemVisible, useOverflowMenu } from "@fluentui/react-overflow";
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
export const MinimumVisible = () => {
  const styles = useStyles();
  const itemIds = new Array(8).fill(0).map((_, i) => i.toString());
  return <Overflow minimumVisible={4}>
      <div className={mergeClasses(styles.container, styles.resizableArea)}>
        {itemIds.map((i) => <OverflowItem key={i} id={i}>
            <Button style={{ paddingLeft: 2, paddingRight: 2 }}>Item {i}</Button>
          </OverflowItem>)}
        <OverflowMenu itemIds={itemIds} />
      </div>
    </Overflow>;
};
const OverflowMenuItem = (props) => {
  const { id } = props;
  const isVisible = useIsOverflowItemVisible(id);
  if (isVisible) {
    return null;
  }
  return <MenuItem>Item {id}</MenuItem>;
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
    return <OverflowMenuItem key={i} id={i} />;
  })}
        </MenuList>
      </MenuPopover>
    </Menu>;
};

export default MinimumVisible;
