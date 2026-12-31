import classes from "./TreeView.stories.module.css";
import { TreeView, IconButton } from "@primer/react";
import React from "react";
import { GrabberIcon } from "@primer/octicons-react";

const ControlledDraggableItem = ({ id, children }) => {
  const [expanded, setExpanded] = React.useState(false);
  return <>
      <TreeView.Item id={id} className={classes.TreeViewItem} expanded={expanded} onExpandedChange={setExpanded}>
        <TreeView.LeadingAction>
          <IconButton
    icon={GrabberIcon}
    variant="invisible"
    aria-label="Reorder item"
    className={classes.TreeViewLeadingAction}
    draggable="true"
    onDragStart={() => {
      setExpanded(false);
    }}
  />
        </TreeView.LeadingAction>
        {children}
      </TreeView.Item>
    </>;
};

const Example = () => {
  return <div className={classes.DraggableItemContainer}>
      <TreeView aria-label="Issues">
        <ControlledDraggableItem id="item-1">Item 1</ControlledDraggableItem>
        <ControlledDraggableItem id="item-2">
          Item 2
          <TreeView.SubTree>
            <TreeView.Item id="item-2-sub-task-1">sub task 1</TreeView.Item>
            <TreeView.Item id="item-2-sub-task-2">sub task 2</TreeView.Item>
          </TreeView.SubTree>
        </ControlledDraggableItem>
        <ControlledDraggableItem id="item-3">Item 3</ControlledDraggableItem>
      </TreeView>
    </div>;
};
export default Example;
