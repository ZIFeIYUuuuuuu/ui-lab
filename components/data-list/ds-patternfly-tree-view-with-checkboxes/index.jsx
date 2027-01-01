import React from "react";
import { useEffect, useState } from "react";
import { TreeView } from "@patternfly/react-core/dist/esm/components/TreeView/TreeView.js";
export const TreeViewWithCheckboxes = () => {
  const [checkedItems, setCheckedItems] = useState([]);
  useEffect(() => {
    console.log("Checked items: ", checkedItems);
  }, [checkedItems]);
  const options = [
    {
      name: "Application launcher",
      id: "example3-AppLaunch",
      checkProps: { "aria-label": "app-launcher-check", checked: false },
      children: [
        {
          name: "Application 1",
          id: "example3-App1",
          checkProps: { checked: false },
          children: [
            {
              name: "Settings",
              id: "example3-App1Settings",
              checkProps: { checked: false }
            },
            {
              name: "Current",
              id: "example3-App1Current",
              checkProps: { checked: false }
            }
          ]
        },
        {
          name: "Application 2",
          id: "example3-App2",
          checkProps: { checked: false },
          children: [
            {
              name: "Settings",
              id: "example3-App2Settings",
              checkProps: { checked: false }
            },
            {
              name: "Loader",
              id: "example3-App2Loader",
              checkProps: { checked: false },
              children: [
                {
                  name: "Loading App 1",
                  id: "example3-LoadApp1",
                  checkProps: { checked: false }
                },
                {
                  name: "Loading App 2",
                  id: "example3-LoadApp2",
                  checkProps: { checked: false }
                },
                {
                  name: "Loading App 3",
                  id: "example3-LoadApp3",
                  checkProps: { checked: false }
                }
              ]
            }
          ]
        }
      ],
      defaultExpanded: true
    },
    {
      name: "Cost management",
      id: "example3-Cost",
      checkProps: { "aria-label": "cost-check", checked: false },
      children: [
        {
          name: "Application 3",
          id: "example3-App3",
          checkProps: { "aria-label": "app-3-check", checked: false },
          children: [
            {
              name: "Settings",
              id: "example3-App3Settings",
              checkProps: { "aria-label": "app-3-settings-check", checked: false }
            },
            {
              name: "Current",
              id: "example3-App3Current",
              checkProps: { "aria-label": "app-3-current-check", checked: false }
            }
          ]
        }
      ]
    },
    {
      name: "Sources",
      id: "example3-Sources",
      checkProps: { "aria-label": "sources-check", checked: false },
      children: [
        {
          name: "Application 4",
          id: "example3-App4",
          checkProps: { "aria-label": "app-4-check", checked: false },
          children: [
            {
              name: "Settings",
              id: "example3-App4Settings",
              checkProps: { "aria-label": "app-4-settings-check", checked: false }
            }
          ]
        }
      ]
    },
    {
      name: "Really really really long folder name that overflows the container it is in",
      id: "example3-Long",
      checkProps: { "aria-label": "long-check", checked: false },
      children: [
        { name: "Application 5", id: "example3-App5", checkProps: { "aria-label": "app-5-check", checked: false } }
      ]
    }
  ];
  const onCheck = (event, treeViewItem) => {
    const checked = event.target.checked;
    const checkedItemTree = options.map((opt) => Object.assign({}, opt)).filter((item) => filterItems(item, treeViewItem));
    const flatCheckedItems = flattenTree(checkedItemTree);
    setCheckedItems(
      (prevCheckedItems) => checked ? prevCheckedItems.concat(flatCheckedItems.filter((item) => !checkedItems.some((i) => i.id === item.id))) : prevCheckedItems.filter((item) => !flatCheckedItems.some((i) => i.id === item.id))
    );
  };
  const isChecked = (dataItem) => checkedItems.some((item) => item.id === dataItem.id);
  const areAllDescendantsChecked = (dataItem) => dataItem.children ? dataItem.children.every((child) => areAllDescendantsChecked(child)) : isChecked(dataItem);
  const areSomeDescendantsChecked = (dataItem) => dataItem.children ? dataItem.children.some((child) => areSomeDescendantsChecked(child)) : isChecked(dataItem);
  const flattenTree = (tree) => {
    let result = [];
    tree.forEach((item) => {
      result.push(item);
      if (item.children) {
        result = result.concat(flattenTree(item.children));
      }
    });
    return result;
  };
  const mapTree = (item) => {
    const hasCheck = areAllDescendantsChecked(item);
    if (item.checkProps) {
      item.checkProps.checked = false;
      if (hasCheck) {
        item.checkProps.checked = true;
      } else {
        const hasPartialCheck = areSomeDescendantsChecked(item);
        if (hasPartialCheck) {
          item.checkProps.checked = null;
        }
      }
      if (item.children) {
        return {
          ...item,
          children: item.children.map((child) => mapTree(child))
        };
      }
    }
    return item;
  };
  const filterItems = (item, checkedItem) => {
    if (item.id === checkedItem.id) {
      return true;
    }
    if (item.children) {
      return (item.children = item.children.map((opt) => Object.assign({}, opt)).filter((child) => filterItems(child, checkedItem))).length > 0;
    }
  };
  const mapped = options.map((item) => mapTree(item));
  return <TreeView
    hasAnimations
    aria-label="Tree View with checkboxes example"
    data={mapped}
    onCheck={onCheck}
    hasCheckboxes
  />;
};

export default TreeViewWithCheckboxes;
