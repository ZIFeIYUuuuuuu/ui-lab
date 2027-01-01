import React from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { EmptyState } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyState.js";
import { EmptyStateBody } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyStateBody.js";
import { EmptyStateFooter } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyStateFooter.js";
import { EmptyStateActions } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyStateActions.js";
import RhMicronsSearchIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-search-icon";
export const EmptyStateNoMatchFound = () => <EmptyState titleText="No results found" headingLevel="h4" icon={RhMicronsSearchIcon}>
    <EmptyStateBody>No results match the filter criteria. Clear all filters and try again.</EmptyStateBody>
    <EmptyStateFooter>
      <EmptyStateActions>
        <Button variant="link">Clear all filters</Button>
      </EmptyStateActions>
    </EmptyStateFooter>
  </EmptyState>;

export default EmptyStateNoMatchFound;
