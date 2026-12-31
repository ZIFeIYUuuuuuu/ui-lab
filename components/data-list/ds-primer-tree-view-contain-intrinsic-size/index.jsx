import { TreeView } from "@primer/react";
import { FileIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => {
  return <TreeView aria-label="Files">
      {Array.from({ length: 10 }).map((_, i) => <TreeView.Item key={i} id={`directory-${i}`} defaultExpanded containIntrinsicSize="2rem">
          <TreeView.LeadingVisual>
            <TreeView.DirectoryIcon />
          </TreeView.LeadingVisual>
          Directory {i}
          <TreeView.SubTree>
            {Array.from({ length: 1e3 }).map((_2, j) => <TreeView.Item key={j} id={`directory-${i}/file-${j}`} containIntrinsicSize="2rem">
                <TreeView.LeadingVisual>
                  <FileIcon />
                </TreeView.LeadingVisual>
                File {j}
              </TreeView.Item>)}
          </TreeView.SubTree>
        </TreeView.Item>)}
    </TreeView>;
};
export default Example;
