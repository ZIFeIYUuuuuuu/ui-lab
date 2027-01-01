import React from "react";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import { FlexItem } from "@patternfly/react-core/dist/esm/layouts/Flex/FlexItem.js";
export const FlexAdjustingWidth = () => <Flex>
    <Flex flex={{ default: "flex_1" }}>
      <FlexItem>Flex item</FlexItem>
    </Flex>
    <Flex flex={{ default: "flex_1" }}>
      <FlexItem>Flex item</FlexItem>
      <FlexItem>Flex item</FlexItem>
    </Flex>
    <Flex flex={{ default: "flex_1" }}>
      <FlexItem>Flex item</FlexItem>
      <FlexItem>Flex item</FlexItem>
      <FlexItem>Flex item</FlexItem>
    </Flex>
  </Flex>;

export default FlexAdjustingWidth;
