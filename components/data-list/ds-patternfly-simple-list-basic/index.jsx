import React from "react";
import { SimpleList } from "@patternfly/react-core/dist/esm/components/SimpleList/SimpleList.js";
import { SimpleListItem } from "@patternfly/react-core/dist/esm/components/SimpleList/SimpleListItem.js";
export const SimpleListBasic = () => {
  const items = [
    <SimpleListItem key="item1" isActive>
      List item 1
    </SimpleListItem>,
    <SimpleListItem key="item2">List item 2</SimpleListItem>,
    <SimpleListItem key="item3">List item 3</SimpleListItem>
  ];
  return <SimpleList aria-label="Simple List Example">{items}</SimpleList>;
};

export default SimpleListBasic;
