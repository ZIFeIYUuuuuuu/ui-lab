import React from "react";
import { useState } from "react";
import { ExpandableSection } from "@patternfly/react-core/dist/esm/components/ExpandableSection/ExpandableSection.js";
import { ExpandableSectionToggle } from "@patternfly/react-core/dist/esm/components/ExpandableSection/ExpandableSectionToggle.js";
import { Stack } from "@patternfly/react-core/dist/esm/layouts/Stack/Stack.js";
import { StackItem } from "@patternfly/react-core/dist/esm/layouts/Stack/StackItem.js";
export const ExpandableSectionDetached = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const onToggle = (isExpanded2) => {
    setIsExpanded(isExpanded2);
  };
  const contentId = "detached-expandable-section-content";
  const toggleId = "detached-expandable-section-toggle";
  return <Stack hasGutter>
      <StackItem>
        <ExpandableSection isExpanded={isExpanded} isDetached direction="up" toggleId={toggleId} contentId={contentId}>
          This content is visible only when the component is expanded.
        </ExpandableSection>
      </StackItem>
      <StackItem>
        <ExpandableSectionToggle
    isExpanded={isExpanded}
    onToggle={onToggle}
    toggleId={toggleId}
    contentId={contentId}
    direction="up"
  >
          {isExpanded ? "Show less detached example content" : "Show more detached example content"}
        </ExpandableSectionToggle>
      </StackItem>
    </Stack>;
};

export default ExpandableSectionDetached;
