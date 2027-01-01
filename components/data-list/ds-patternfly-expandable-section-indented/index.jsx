import React from "react";
import { useState } from "react";
import { ExpandableSection } from "@patternfly/react-core/dist/esm/components/ExpandableSection/ExpandableSection.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
export const ExpandableSectionIndented = () => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isDisplayLgChecked, setIsDisplayLgChecked] = useState(false);
  const onToggle = (_event, isExpanded2) => {
    setIsExpanded(isExpanded2);
  };
  const onDisplaySizeCheck = (_event, checked) => setIsDisplayLgChecked(checked);
  return <>
      <Checkbox
    id="displaySize-checkbox"
    isChecked={isDisplayLgChecked}
    label='displaySize="lg"'
    onChange={onDisplaySizeCheck}
  />
      <br />
      <ExpandableSection
    toggleText={isExpanded ? "Show less indented example content" : "Show more indented example content"}
    onToggle={onToggle}
    isExpanded={isExpanded}
    isIndented
    displaySize={isDisplayLgChecked ? "lg" : "default"}
  >
        This content is visible only when the component is expanded.
      </ExpandableSection>
    </>;
};

export default ExpandableSectionIndented;
