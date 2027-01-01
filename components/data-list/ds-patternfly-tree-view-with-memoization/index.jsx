import React from "react";
import { Fragment, useState } from "react";
import { TreeView } from "@patternfly/react-core/dist/esm/components/TreeView/TreeView.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const TreeViewWithMemoization = () => {
  const [activeItems, setActiveItems] = useState();
  const [allExpanded, setAllExpanded] = useState(false);
  const onSelect = (_event, treeViewItem) => {
    const filtered = [];
    options.forEach((item) => filterItems(item, treeViewItem.id, filtered));
    if (treeViewItem && !treeViewItem.children) {
      setActiveItems(filtered);
    }
  };
  const onToggle = (_event) => {
    setAllExpanded((prevAllExpanded) => !prevAllExpanded);
  };
  const filterItems = (item, input, list) => {
    if (item.children) {
      let childContained = false;
      item.children.forEach((child) => {
        if (childContained) {
          filterItems(child, input, list);
        } else {
          childContained = filterItems(child, input, list);
        }
      });
      if (childContained) {
        list.push(item);
      }
    }
    if (item.id === input) {
      list.push(item);
      return true;
    } else {
      return false;
    }
  };
  const options = [];
  for (let i = 1; i <= 20; i++) {
    const childNum = 5;
    const childOptions = [];
    for (let j = 1; j <= childNum; j++) {
      childOptions.push({ name: "Child " + j, id: `Option${i} - Child${j}` });
    }
    options.push({ name: "Option " + i, id: i.toString(), children: childOptions });
  }
  const tree = <TreeView
    hasAnimations
    aria-label="Tree View with memoization example"
    data={options}
    activeItems={activeItems}
    onSelect={onSelect}
    allExpanded={allExpanded}
    useMemo
  />;
  return <Fragment>
      <Button variant="link" onClick={onToggle}>
        {allExpanded && "Collapse all"}
        {!allExpanded && "Expand all"}
      </Button>
      {tree}
    </Fragment>;
};

export default TreeViewWithMemoization;
