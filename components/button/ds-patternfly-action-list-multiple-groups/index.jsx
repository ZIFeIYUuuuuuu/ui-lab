import React from "react";
import { ActionList } from "@patternfly/react-core/dist/esm/components/ActionList/ActionList.js";
import { ActionListGroup } from "@patternfly/react-core/dist/esm/components/ActionList/ActionListGroup.js";
import { ActionListItem } from "@patternfly/react-core/dist/esm/components/ActionList/ActionListItem.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const ActionListMultipleGroups = () => <ActionList>
    <ActionListGroup>
      <ActionListItem>
        <Button variant="primary" id="multi-group-next-button">
          Next
        </Button>
      </ActionListItem>
      <ActionListItem>
        <Button variant="secondary" id="multi-group-back-button">
          Back
        </Button>
      </ActionListItem>
    </ActionListGroup>
    <ActionListGroup>
      <ActionListItem>
        <Button variant="primary" id="multi-group-submit-button">
          Submit
        </Button>
      </ActionListItem>
      <ActionListItem>
        <Button variant="link" id="multi-group-cancel-button">
          Cancel
        </Button>
      </ActionListItem>
    </ActionListGroup>
  </ActionList>;

export default ActionListMultipleGroups;
