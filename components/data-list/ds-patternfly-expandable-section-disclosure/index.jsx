import React from "react";
import { useState } from "react";
import { ExpandableSection } from "@patternfly/react-core/dist/esm/components/ExpandableSection/ExpandableSection.js";
export const ExpandableSectionDisclosure = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const onToggle = (_event, isExpanded2) => {
    setIsExpanded(isExpanded2);
  };
  return <ExpandableSection
    toggleText={isExpanded ? "Show less disclosure variation example content" : "Show more disclosure variation example content"}
    onToggle={onToggle}
    isExpanded={isExpanded}
    displaySize="lg"
    isWidthLimited
  >
      This content is visible only when the component is expanded.
    </ExpandableSection>;
};

export default ExpandableSectionDisclosure;
