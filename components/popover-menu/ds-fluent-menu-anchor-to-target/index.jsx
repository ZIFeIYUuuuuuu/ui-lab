import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Menu, MenuList, MenuItem, MenuPopover } from "@fluentui/react-menu";
import { useRestoreFocusTarget } from "@fluentui/react-tabster";
export const AnchorToCustomTarget = () => {
  const buttonRef = React.useRef(null);
  const customAnchorRef = React.useRef(null);
  const positioningRef = React.useRef(null);
  const [open, setOpen] = React.useState(false);
  const onOpenChange = (e, data) => {
    if (data.type === "clickOutside" && (e.target === customAnchorRef.current || e.target === buttonRef.current)) {
      return;
    }
    setOpen(data.open);
  };
  React.useEffect(() => {
    if (buttonRef.current) {
      positioningRef.current?.setTarget(buttonRef.current);
    }
  }, [buttonRef, positioningRef]);
  const restoreFocusTargetAttribute = useRestoreFocusTarget();
  return <>
      <Button {...restoreFocusTargetAttribute} ref={customAnchorRef} onClick={() => setOpen((s) => !s)}>
        Open menu
      </Button>
      <Button {...restoreFocusTargetAttribute} ref={buttonRef} onClick={() => setOpen((s) => !s)}>
        Custom target
      </Button>
      <Menu open={open} onOpenChange={onOpenChange} positioning={{ positioningRef }}>
        <MenuPopover>
          <MenuList>
            <MenuItem>New </MenuItem>
            <MenuItem>New Window</MenuItem>
            <MenuItem disabled>Open File</MenuItem>
            <MenuItem>Open Folder</MenuItem>
          </MenuList>
        </MenuPopover>
      </Menu>
    </>;
};

export default AnchorToCustomTarget;
