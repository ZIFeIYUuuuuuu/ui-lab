import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-menu";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
const useStyles = makeStyles({
  root: {
    display: "flex",
    alignItems: "start",
    gap: tokens.spacingHorizontalXXXL
  }
});
export const ContextMenuCustomTarget = () => {
  const styles = useStyles();
  const targetRef = React.useRef(null);
  const positioningRef = React.useRef(null);
  const keyboardInvocationRef = React.useRef(false);
  return <div className={styles.root}>
      <Button ref={targetRef}>Keyboard anchor</Button>
      <Menu
    openOnContext
    positioning={{ positioningRef }}
    onOpenChange={(_, data) => {
      if (data.open && keyboardInvocationRef.current) {
        positioningRef.current?.setTarget(targetRef.current);
      }
      keyboardInvocationRef.current = false;
    }}
  >
        <MenuTrigger disableButtonEnhancement>
          <Button
    onKeyDown={(event) => {
      keyboardInvocationRef.current = event.key === "ContextMenu" || event.shiftKey && event.key === "F10";
    }}
    onPointerDown={() => {
      keyboardInvocationRef.current = false;
    }}
  >
            Right-click or press Shift+F10
          </Button>
        </MenuTrigger>
        <MenuPopover>
          <MenuList>
            <MenuItem>New</MenuItem>
            <MenuItem>Open</MenuItem>
          </MenuList>
        </MenuPopover>
      </Menu>
    </div>;
};

export default ContextMenuCustomTarget;
