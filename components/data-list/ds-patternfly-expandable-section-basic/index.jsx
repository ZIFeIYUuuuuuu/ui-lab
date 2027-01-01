import React from "react";
import { useState } from "react";
import { ExpandableSection } from "@patternfly/react-core/dist/esm/components/ExpandableSection/ExpandableSection.js";
export const ExpandableSectionBasic = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const onToggle = (_event, isExpanded2) => {
    setIsExpanded(isExpanded2);
  };
  return <ExpandableSection
    toggleText={isExpanded ? "Show less basic example content" : "Show more basic example content"}
    onToggle={onToggle}
    isExpanded={isExpanded}
  >
      This content is visible only when the component is expanded.
    </ExpandableSection>;
};

export default ExpandableSectionBasic;
