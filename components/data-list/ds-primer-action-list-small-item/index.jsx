import { ActionList } from "@primer/react";
import React from "react";

const Example = () => <ActionList>
    <ActionList.Item size="small">Small item</ActionList.Item>
    <ActionList.Item size="small">
      Small item
      <ActionList.Description>With inline description</ActionList.Description>
    </ActionList.Item>
    <ActionList.Item size="small">
      Small item
      <ActionList.Description variant="block">With block description</ActionList.Description>
    </ActionList.Item>
  </ActionList>;
export default Example;
