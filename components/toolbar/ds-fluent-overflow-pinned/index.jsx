import * as React from "react";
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
export const Pinned = () => {
  const styles = useStyles();
  const [selected, setSelected] = React.useState(() => /* @__PURE__ */ new Set(["6"]));
  const onSelect = (itemId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };
  const itemIds = new Array(8).fill(0).map((_, i) => i.toString());
  return <Overflow>
      <div className={mergeClasses(styles.container, styles.resizableArea)}>
        {itemIds.map((i) => <OverflowSelectionItem onSelectItem={onSelect} key={i} id={i} selected={selected.has(i)} />)}
        <OverflowMenu itemIds={itemIds} onSelect={onSelect} />
      </div>
    </Overflow>;
};
const OverflowSelectionItem = (props) => {
  const onClick = () => {
    props.onSelectItem?.(props.id);
  };
  return <OverflowItem id={props.id} pinned={props.selected}>
      <Button
    aria-pressed={props.selected ? "true" : "false"}
    appearance={props.selected ? "primary" : "secondary"}
    onClick={onClick}
  >
        Item {props.id}
      </Button>
    </OverflowItem>;
};
const OverflowMenuItem = (props) => {
  const { id, onClick } = props;
  const isVisible = useIsOverflowItemVisible(id);
  if (isVisible) {
    return null;
  }
  return <MenuItem onClick={onClick}>Item {id}</MenuItem>;
};
const OverflowMenu = ({ itemIds, onSelect }) => {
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
          {itemIds.map((i) => <OverflowMenuItem onClick={() => onSelect(i)} key={i} id={i} />)}
        </MenuList>
      </MenuPopover>
    </Menu>;
};

export default Pinned;
