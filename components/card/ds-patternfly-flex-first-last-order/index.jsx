import React from "react";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import { FlexItem } from "@patternfly/react-core/dist/esm/layouts/Flex/FlexItem.js";
export const FlexFirstLastOrder = () => <Flex className="example-border">
    <FlexItem spacer={{ default: "spacerNone" }} order={{ default: "2" }}>
      Item A
    </FlexItem>
    <FlexItem>Item B</FlexItem>
    <FlexItem spacer={{ default: "spacerMd" }} order={{ default: "-1" }}>
      Item C
    </FlexItem>
  </Flex>;

export default FlexFirstLastOrder;
