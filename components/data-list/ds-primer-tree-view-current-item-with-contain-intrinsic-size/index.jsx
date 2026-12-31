import { TreeView } from "@primer/react";
import { FileIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => {
  return <TreeView aria-label="Files">
      <TreeView.Item id="file-1" containIntrinsicSize="2rem">
        <TreeView.LeadingVisual>
          <FileIcon />
        </TreeView.LeadingVisual>
        File 1
      </TreeView.Item>
      <TreeView.Item id="file-2" containIntrinsicSize="2rem" current>
        <TreeView.LeadingVisual>
          <FileIcon />
        </TreeView.LeadingVisual>
        File 2
      </TreeView.Item>
      <TreeView.Item id="file-3" containIntrinsicSize="2rem">
        <TreeView.LeadingVisual>
          <FileIcon />
        </TreeView.LeadingVisual>
        File 3
      </TreeView.Item>
    </TreeView>;
};
export default Example;
