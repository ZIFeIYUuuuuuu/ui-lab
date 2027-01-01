import * as React from "react";
import { Button } from "@fluentui/react-button";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-menu";
import { Tree, TreeItem, TreeItemLayout } from "@fluentui/react-tree";
import { useRestoreFocusTarget } from "@fluentui/react-tabster";
import { MoreHorizontal20Regular } from "@fluentui/react-icons/svg/more-horizontal";
const ItemWithControlledMenu = ({ children }) => {
  const [open, setOpen] = React.useState(false);
  const focusTargetAttribute = useRestoreFocusTarget();
  const treeItemRef = React.useRef(null);
  return <TreeItem ref={treeItemRef} itemType="leaf" aria-description="has actions" {...focusTargetAttribute}>
      <TreeItemLayout
    actions={{
      onVisibilityChange: (_, data) => {
        if (!data.visible) {
          setOpen(false);
        }
      },
      children: <Menu open={open} onOpenChange={(_, data) => setOpen(data.open)}>
              <MenuTrigger disableButtonEnhancement>
                <Button
        aria-label={`More options for ${children}`}
        appearance="subtle"
        icon={<MoreHorizontal20Regular />}
        onPointerDownCapture={() => {
          if (!open) {
            treeItemRef.current?.focus({ preventScroll: true });
          }
        }}
      />
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem>Open</MenuItem>
                  <MenuItem>Rename</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
    }}
  >
        {children}
      </TreeItemLayout>
    </TreeItem>;
};
export const ActionsControlled = () => <Tree aria-label="Controlled action menus">
    <ItemWithControlledMenu>item 1</ItemWithControlledMenu>
    <ItemWithControlledMenu>item 2</ItemWithControlledMenu>
  </Tree>;

export default ActionsControlled;
