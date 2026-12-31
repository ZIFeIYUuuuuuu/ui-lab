import React from "react";
import { JumpLinks } from "@patternfly/react-core/dist/esm/components/JumpLinks/JumpLinks.js";
import { JumpLinksItem } from "@patternfly/react-core/dist/esm/components/JumpLinks/JumpLinksItem.js";
export const JumpLinksWithLabel = () => <>
    <JumpLinks label="Jump to first section in jump links with label example">
      <JumpLinksItem href="#">Inactive section</JumpLinksItem>
      <JumpLinksItem href="#" isActive>
        Active section
      </JumpLinksItem>
      <JumpLinksItem href="#">Inactive section</JumpLinksItem>
    </JumpLinks>
    <JumpLinks isCentered label="Jump to second section in jump links with label example">
      <JumpLinksItem href="#">Inactive section</JumpLinksItem>
      <JumpLinksItem href="#" isActive>
        Active section
      </JumpLinksItem>
      <JumpLinksItem href="#">Inactive section</JumpLinksItem>
    </JumpLinks>
  </>;

export default JumpLinksWithLabel;
