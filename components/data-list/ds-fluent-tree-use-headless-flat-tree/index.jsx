import React from "react";
import { FlatTree, TreeItem, TreeItemLayout, useHeadlessFlatTree_unstable } from "@fluentui/react-tree";
import { Button } from "@fluentui/react-button";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-menu";
import { useRestoreFocusTarget } from "@fluentui/react-tabster";
import { Edit20Regular } from "@fluentui/react-icons/svg/edit";
import { MoreHorizontal20Regular } from "@fluentui/react-icons/svg/more-horizontal";
const flatTreeItems = [
  { value: "1", content: "Level 1, item 1" },
  { value: "1-1", parentValue: "1", content: "Level 2, item 1" },
  { value: "1-2", parentValue: "1", content: "Level 2, item 2" },
  { value: "1-3", parentValue: "1", content: "Level 2, item 3" },
  { value: "2", content: "Level 1, item 2" },
  { value: "2-1", parentValue: "2", content: "Level 2, item 1" },
  { value: "2-1-1", parentValue: "2-1", content: "Level 3, item 1" },
  { value: "2-1-1-1", parentValue: "2-1-1", content: "Level 4, item 1" }
];
const ActionsExample = () => <>
    <Button aria-label="Edit" appearance="subtle" icon={<Edit20Regular />} />
    <Menu>
      <MenuTrigger disableButtonEnhancement>
        <Button aria-label="More options" appearance="subtle" icon={<MoreHorizontal20Regular />} />
      </MenuTrigger>

      <MenuPopover>
        <MenuList>
          <MenuItem>New</MenuItem>
          <MenuItem>New Window</MenuItem>
          <MenuItem disabled>Open File</MenuItem>
          <MenuItem>Open Folder</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  </>;
export const UseHeadlessFlatTree = () => {
  const flatTree = useHeadlessFlatTree_unstable(flatTreeItems);
  const focusTargetAttribute = useRestoreFocusTarget();
  return <FlatTree {...flatTree.getTreeProps()} aria-label="Flat Tree">
      {Array.from(flatTree.items(), (flatTreeItem) => {
    const { content, ...treeItemProps } = flatTreeItem.getTreeItemProps();
    return <Menu key={flatTreeItem.value} positioning="below-end" openOnContext>
            <MenuTrigger disableButtonEnhancement>
              <TreeItem aria-description="has actions" {...focusTargetAttribute} {...treeItemProps}>
                <TreeItemLayout actions={<ActionsExample />}>{content}</TreeItemLayout>
              </TreeItem>
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                <MenuItem>Edit</MenuItem>
                <MenuItem>New</MenuItem>
                <MenuItem>New Window</MenuItem>
                <MenuItem disabled>Open File</MenuItem>
                <MenuItem>Open Folder</MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>;
  })}
    </FlatTree>;
};

export default UseHeadlessFlatTree;
