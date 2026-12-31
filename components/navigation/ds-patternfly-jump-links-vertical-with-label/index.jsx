import React from "react";
import { JumpLinks } from "@patternfly/react-core/dist/esm/components/JumpLinks/JumpLinks.js";
import { JumpLinksItem } from "@patternfly/react-core/dist/esm/components/JumpLinks/JumpLinksItem.js";
export const JumpLinksVerticalWithLabel = () => <JumpLinks isVertical label="Jump to vertical example sections with labels">
    <JumpLinksItem href="#">Inactive section</JumpLinksItem>
    <JumpLinksItem href="#" isActive>
      Active section
    </JumpLinksItem>
    <JumpLinksItem href="#">Inactive section</JumpLinksItem>
  </JumpLinks>;

export default JumpLinksVerticalWithLabel;
