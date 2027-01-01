import React from "react";
import { Tree, TreeItem, TreeItemLayout } from "@fluentui/react-tree";
import { Image20Regular } from "@fluentui/react-icons/svg/image";
import { LockClosed20Regular } from "@fluentui/react-icons/svg/lock-closed";
import { Person20Regular } from "@fluentui/react-icons/svg/person";
import { Warning20Regular } from "@fluentui/react-icons/svg/warning";
export const IconBeforeAndAfter = () => {
  return <Tree aria-label="Icon Before & After">
      <TreeItem itemType="branch">
        <TreeItemLayout iconBefore={<Image20Regular />} iconAfter={<LockClosed20Regular />}>
          level 1, item 1
        </TreeItemLayout>
        <Tree>
          <TreeItem itemType="leaf">
            <TreeItemLayout iconBefore={<Person20Regular />}>icon before</TreeItemLayout>
          </TreeItem>
          <TreeItem itemType="leaf">
            <TreeItemLayout iconBefore={<Person20Regular />}>icon before</TreeItemLayout>
          </TreeItem>
        </Tree>
      </TreeItem>
      <TreeItem itemType="branch">
        <TreeItemLayout iconBefore={<Image20Regular />} iconAfter={<LockClosed20Regular />}>
          level 1, item 2
        </TreeItemLayout>
        <Tree>
          <TreeItem itemType="leaf">
            <TreeItemLayout iconAfter={<Warning20Regular />}>icon after</TreeItemLayout>
          </TreeItem>
        </Tree>
      </TreeItem>
    </Tree>;
};

export default IconBeforeAndAfter;
