import React from "react";
import { List, ListComponent, OrderType } from "@patternfly/react-core/dist/esm/components/List/List.js";
import { ListItem } from "@patternfly/react-core/dist/esm/components/List/ListItem.js";
export const ListOrdered = () => <List component={ListComponent.ol} type={OrderType.number}>
    <ListItem>First</ListItem>
    <ListItem>Second</ListItem>
    <ListItem>Third</ListItem>
  </List>;

export default ListOrdered;
