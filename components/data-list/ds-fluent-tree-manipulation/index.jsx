import * as React from "react";
import { FlatTree, FlatTreeItem, TreeItemLayout, useHeadlessFlatTree_unstable } from "@fluentui/react-tree";
import { Delete20Regular } from "@fluentui/react-icons/svg/delete";
import { Button } from "@fluentui/react-button";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-menu";
import { useRestoreFocusTarget } from "@fluentui/react-tabster";
const subtrees = [
  [
    { value: "1", content: "Level 1, item 1" },
    { value: "1-1", parentValue: "1", content: "Item 1-1" },
    { value: "1-2", parentValue: "1", content: "Item 1-2" }
  ],
  [
    { value: "2", content: "Level 1, item 2" },
    { value: "2-1", parentValue: "2", content: "Item 2-1" }
  ]
];
const CustomTreeItem = React.forwardRef(
  ({ onRemoveItem, ...props }, ref) => {
    const focusTargetAttribute = useRestoreFocusTarget();
    const level = props["aria-level"];
    const value = props.value;
    const isItemRemovable = level !== 1 && !value.endsWith("-btn");
    const handleRemoveItem = React.useCallback(() => {
      onRemoveItem?.(value);
    }, [value, onRemoveItem]);
    return <Menu positioning="below-end" openOnContext>
        <MenuTrigger disableButtonEnhancement>
          <FlatTreeItem aria-description="has actions" {...focusTargetAttribute} {...props} ref={ref}>
            <TreeItemLayout
      actions={isItemRemovable ? <Button
        aria-label="Remove item"
        appearance="subtle"
        onClick={handleRemoveItem}
        icon={<Delete20Regular />}
      /> : void 0}
    >
              {props.children}
            </TreeItemLayout>
          </FlatTreeItem>
        </MenuTrigger>
        <MenuPopover>
          <MenuList>
            <MenuItem onClick={handleRemoveItem}>Remove item</MenuItem>
          </MenuList>
        </MenuPopover>
      </Menu>;
  }
);
export const Manipulation = () => {
  const [trees, setTrees] = React.useState(subtrees);
  const itemToFocusRef = React.useRef(null);
  const [itemToFocusValue, setItemToFocusValue] = React.useState();
  const handleClick = (value) => {
    if (value.endsWith("-btn")) {
      const subtreeIndex = Number(value[0]) - 1;
      addFlatTreeItem(subtreeIndex);
    }
  };
  const addFlatTreeItem = (subtreeIndex) => setTrees((currentTrees) => {
    const lastItem = currentTrees[subtreeIndex][currentTrees[subtreeIndex].length - 1];
    const newItemValue = `${subtreeIndex + 1}-${Number(lastItem.value.toString().slice(2)) + 1}`;
    setItemToFocusValue(newItemValue);
    const nextSubTree = [
      ...currentTrees[subtreeIndex],
      {
        value: newItemValue,
        parentValue: currentTrees[subtreeIndex][0].value,
        content: `New item ${newItemValue}`
      }
    ];
    return [...currentTrees.slice(0, subtreeIndex), nextSubTree, ...currentTrees.slice(subtreeIndex + 1)];
  });
  const removeFlatTreeItem = React.useCallback(
    (value) => setTrees((currentTrees) => {
      const subtreeIndex = Number(value[0]) - 1;
      const currentSubTree = trees[subtreeIndex];
      const itemIndex = currentSubTree.findIndex((item) => item.value === value);
      const nextSubTree = trees[subtreeIndex].filter((_item, index) => index !== itemIndex);
      const nextItemValue = currentSubTree[itemIndex + 1]?.value;
      const prevItemValue = currentSubTree[itemIndex - 1]?.value;
      setItemToFocusValue(nextItemValue || prevItemValue);
      return [...currentTrees.slice(0, subtreeIndex), nextSubTree, ...currentTrees.slice(subtreeIndex + 1)];
    }),
    [trees]
  );
  const flatTree = useHeadlessFlatTree_unstable(
    React.useMemo(
      () => [
        ...trees[0],
        {
          value: "1-btn",
          parentValue: "1",
          content: "Add new item"
        },
        ...trees[1],
        {
          value: "2-btn",
          parentValue: "2",
          content: "Add new item"
        }
      ],
      [trees]
    ),
    { defaultOpenItems: ["1", "2"] }
  );
  React.useEffect(() => {
    if (itemToFocusRef.current) {
      itemToFocusRef.current.focus();
      setItemToFocusValue(void 0);
    }
  }, [itemToFocusValue]);
  return <FlatTree {...flatTree.getTreeProps()} aria-label="Manipulation">
      {Array.from(flatTree.items(), (item) => {
    const { content, ...treeItemProps } = item.getTreeItemProps();
    return <CustomTreeItem
      {...treeItemProps}
      key={item.value}
      onClick={() => handleClick(item.value)}
      onRemoveItem={removeFlatTreeItem}
      ref={item.value === itemToFocusValue ? itemToFocusRef : void 0}
    >
            {content}
          </CustomTreeItem>;
  })}
    </FlatTree>;
};

export default Manipulation;
