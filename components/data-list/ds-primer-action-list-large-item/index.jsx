import { ActionList } from "@primer/react";
import React from "react";

const Example = () => <ActionList>
    <ActionList.Item size="large">Large item</ActionList.Item>
    <ActionList.Item size="large">
      Large item
      <ActionList.Description>With inline description</ActionList.Description>
    </ActionList.Item>
    <ActionList.Item size="large">
      Large item
      <ActionList.Description variant="block">With block description</ActionList.Description>
    </ActionList.Item>
  </ActionList>;
export default Example;
