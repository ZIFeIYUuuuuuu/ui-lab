import { Button, TreeView, IconButton } from "@primer/react";
import { FileIcon, KebabHorizontalIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div>
    <Button>Focusable element before TreeView</Button>
    <TreeView aria-label="Test tree">
      <TreeView.Item id="src" defaultExpanded>
        <TreeView.LeadingVisual>
          <TreeView.DirectoryIcon />
        </TreeView.LeadingVisual>
        src
        <TreeView.SubTree>
          <TreeView.Item id="src/Avatar.tsx">
            <TreeView.LeadingVisual>
              <FileIcon />
            </TreeView.LeadingVisual>
            Avatar.tsx
            <IconButton
  variant="invisible"
  icon={KebabHorizontalIcon}
  aria-label="Secondary actions"
  aria-hidden
  tabIndex={-1}
/>
          </TreeView.Item>
          <TreeView.Item id="src/Button" defaultExpanded>
            <TreeView.LeadingVisual>
              <TreeView.DirectoryIcon />
            </TreeView.LeadingVisual>
            Button
            <TreeView.SubTree>
              <TreeView.Item id="src/Button/Button.tsx">
                <TreeView.LeadingVisual>
                  <FileIcon />
                </TreeView.LeadingVisual>
                Button.tsx
                <IconButton
  variant="invisible"
  icon={KebabHorizontalIcon}
  aria-label="Secondary actions"
  aria-hidden
  tabIndex={-1}
/>
              </TreeView.Item>
            </TreeView.SubTree>
          </TreeView.Item>
        </TreeView.SubTree>
      </TreeView.Item>
    </TreeView>
    <Button>Focusable element after TreeView</Button>
  </div>;
export default Example;
