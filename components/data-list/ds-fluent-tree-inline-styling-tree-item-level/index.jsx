import React from "react";
import { Tree, TreeItem, TreeItemLayout, treeItemLevelToken, useSubtreeContext_unstable } from "@fluentui/react-tree";
export const InlineStylingTreeItemLevel = () => {
  const { level } = useSubtreeContext_unstable();
  return level === 0 ? <Tree aria-label="Inline Styling Tree Item Level">
      <InlineStylingTreeItemLevel />
    </Tree> : <TreeItem value={level} itemType="branch" style={{ [treeItemLevelToken]: level }}>
      <TreeItemLayout>{`level ${level}, item 1`}</TreeItemLayout>
      <Tree>
        <InlineStylingTreeItemLevel />
      </Tree>
    </TreeItem>;
};

export default InlineStylingTreeItemLevel;
