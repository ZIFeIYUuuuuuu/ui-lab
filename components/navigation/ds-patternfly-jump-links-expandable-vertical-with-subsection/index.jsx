import React from "react";
import { JumpLinks } from "@patternfly/react-core/dist/esm/components/JumpLinks/JumpLinks.js";
import { JumpLinksItem } from "@patternfly/react-core/dist/esm/components/JumpLinks/JumpLinksItem.js";
import { JumpLinksList } from "@patternfly/react-core/dist/esm/components/JumpLinks/JumpLinksList.js";
export const JumpLinksExpandableVerticalWithSubsection = () => <JumpLinks isVertical label="Jump to expandable vertical section" expandable={{ default: "expandable" }}>
    <JumpLinksItem href="#">Inactive section</JumpLinksItem>
    <JumpLinksItem href="#">
      Section with active subsection
      <JumpLinksList aria-label="Expandable vertical section subsection">
        <JumpLinksItem href="#" isActive>
          Active subsection
        </JumpLinksItem>
        <JumpLinksItem href="#">Inactive subsection</JumpLinksItem>
        <JumpLinksItem href="#">Inactive subsection</JumpLinksItem>
      </JumpLinksList>
    </JumpLinksItem>
    <JumpLinksItem href="#">Inactive section</JumpLinksItem>
    <JumpLinksItem href="#">Inactive section</JumpLinksItem>
  </JumpLinks>;

export default JumpLinksExpandableVerticalWithSubsection;
