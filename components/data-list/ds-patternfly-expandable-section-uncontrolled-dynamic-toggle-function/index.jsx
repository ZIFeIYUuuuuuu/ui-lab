import React from "react";
import { ExpandableSection } from "@patternfly/react-core/dist/esm/components/ExpandableSection/ExpandableSection.js";
export const ExpandableSectionUncontrolledDynamicToggleFunction = () => <ExpandableSection
  toggleContent={(isExpanded) => isExpanded ? "Show less uncontrolled dynamic toggle example content" : "Show more uncontrolled dynamic toggle example content"}
>
    This content is visible only when the component is expanded.
  </ExpandableSection>;

export default ExpandableSectionUncontrolledDynamicToggleFunction;
