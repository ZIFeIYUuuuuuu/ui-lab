import React from "react";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import { FlexItem } from "@patternfly/react-core/dist/esm/layouts/Flex/FlexItem.js";
export const FlexResponsiveFirstLastOrder = () => <Flex className="example-border">
    <FlexItem spacer={{ lg: "spacerNone" }} order={{ lg: "2" }}>
      Item A
    </FlexItem>
    <FlexItem spacer={{ md: "spacerNone", lg: "spacerMd" }} order={{ default: "-1", md: "1" }}>
      Item B
    </FlexItem>
    <FlexItem spacer={{ default: "spacerMd" }} order={{ md: "-1" }}>
      Item C
    </FlexItem>
  </Flex>;

export default FlexResponsiveFirstLastOrder;
