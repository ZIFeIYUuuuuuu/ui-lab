import React from "react";
import { useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { EmptyState, EmptyStateVariant } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyState.js";
import { EmptyStateBody } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyStateBody.js";
import { EmptyStateFooter } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyStateFooter.js";
import { NotificationDrawer } from "@patternfly/react-core/dist/esm/components/NotificationDrawer/NotificationDrawer.js";
import { NotificationDrawerBody } from "@patternfly/react-core/dist/esm/components/NotificationDrawer/NotificationDrawerBody.js";
import { NotificationDrawerHeader } from "@patternfly/react-core/dist/esm/components/NotificationDrawer/NotificationDrawerHeader.js";
import { NotificationDrawerGroup } from "@patternfly/react-core/dist/esm/components/NotificationDrawer/NotificationDrawerGroup.js";
import { NotificationDrawerGroupList } from "@patternfly/react-core/dist/esm/components/NotificationDrawer/NotificationDrawerGroupList.js";
import { NotificationDrawerList } from "@patternfly/react-core/dist/esm/components/NotificationDrawer/NotificationDrawerList.js";
import { NotificationDrawerListItem } from "@patternfly/react-core/dist/esm/components/NotificationDrawer/NotificationDrawerListItem.js";
import { NotificationDrawerListItemBody } from "@patternfly/react-core/dist/esm/components/NotificationDrawer/NotificationDrawerListItemBody.js";
import { NotificationDrawerListItemHeader } from "@patternfly/react-core/dist/esm/components/NotificationDrawer/NotificationDrawerListItemHeader.js";
import { EmptyStateActions } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyStateActions.js";
import RhMicronsSearchIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-search-icon";
export const NotificationDrawerLightweight = () => {
  const [firstGroupExpanded, setFirstGroupExpanded] = useState(false);
  const [secondGroupExpanded, setSecondGroupExpanded] = useState(true);
  const [thirdGroupExpanded, setThirdGroupExpanded] = useState(false);
  const toggleFirstDrawer = (_event, value) => {
    setFirstGroupExpanded(value);
    setSecondGroupExpanded(false);
    setThirdGroupExpanded(false);
  };
  const toggleSecondDrawer = (_event, value) => {
    setSecondGroupExpanded(value);
    setFirstGroupExpanded(false);
    setThirdGroupExpanded(false);
  };
  const toggleThirdDrawer = (_event, value) => {
    setThirdGroupExpanded(value);
    setSecondGroupExpanded(false);
    setFirstGroupExpanded(false);
  };
  const onDrawerClose = (_event) => {
  };
  return <NotificationDrawer>
      <NotificationDrawerHeader onClose={(event) => onDrawerClose(event)} />
      <NotificationDrawerBody>
        <NotificationDrawerGroupList>
          <NotificationDrawerGroup
    title="First notification group"
    isExpanded={firstGroupExpanded}
    count={4}
    isRead={true}
    onExpand={toggleFirstDrawer}
  >
            <NotificationDrawerList
    isHidden={!firstGroupExpanded}
    aria-label="Notifications in the first lightweight group"
  >
              <NotificationDrawerListItem variant="info">
                <NotificationDrawerListItemHeader
    variant="info"
    title="Info notification title"
    srTitle="Info notification:"
  />
                <NotificationDrawerListItemBody timestamp="5 minutes ago">
                  This is an info notification description.
                </NotificationDrawerListItemBody>
              </NotificationDrawerListItem>
              <NotificationDrawerListItem variant="danger">
                <NotificationDrawerListItemHeader
    variant="danger"
    title="Danger notification title. This is a long title to show how the title will wrap if it is long and wraps to multiple lines."
    srTitle="Danger notification:"
  />
                <NotificationDrawerListItemBody timestamp="10 minutes ago">
                  This is a danger notification description. This is a long description to show how the title will wrap
                  if it is long and wraps to multiple lines.
                </NotificationDrawerListItemBody>
              </NotificationDrawerListItem>
              <NotificationDrawerListItem variant="warning">
                <NotificationDrawerListItemHeader
    variant="warning"
    title="Warning notification title"
    srTitle="Warning notification:"
  />
                <NotificationDrawerListItemBody timestamp="20 minutes ago">
                  This is a warning notification description.
                </NotificationDrawerListItemBody>
              </NotificationDrawerListItem>
              <NotificationDrawerListItem variant="success">
                <NotificationDrawerListItemHeader
    variant="success"
    title="Success notification title"
    srTitle="Success notification:"
  />
                <NotificationDrawerListItemBody timestamp="30 minutes ago">
                  This is a success notification description.
                </NotificationDrawerListItemBody>
              </NotificationDrawerListItem>
            </NotificationDrawerList>
          </NotificationDrawerGroup>
          <NotificationDrawerGroup
    title="Second notification group"
    isExpanded={secondGroupExpanded}
    count={4}
    isRead={true}
    onExpand={toggleSecondDrawer}
  >
            <NotificationDrawerList
    isHidden={!secondGroupExpanded}
    aria-label="Notifications in the second lightweight group"
  >
              <NotificationDrawerListItem variant="info">
                <NotificationDrawerListItemHeader
    variant="info"
    title="Info notification title w/action"
    srTitle="Info notification:"
  >
                  <Button variant="link">Action</Button>
                </NotificationDrawerListItemHeader>
                <NotificationDrawerListItemBody timestamp="5 minutes ago">
                  This is an info notification description.
                </NotificationDrawerListItemBody>
              </NotificationDrawerListItem>
              <NotificationDrawerListItem variant="danger">
                <NotificationDrawerListItemHeader
    variant="danger"
    title="Danger notification title. This is a long title to show how the title will wrap if it is long and wraps to multiple lines."
    srTitle="Danger notification:"
  />
                <NotificationDrawerListItemBody timestamp="10 minutes ago">
                  This is a danger notification description. This is a long description to show how the title will wrap
                  if it is long and wraps to multiple lines.
                </NotificationDrawerListItemBody>
              </NotificationDrawerListItem>
              <NotificationDrawerListItem variant="warning">
                <NotificationDrawerListItemHeader
    variant="warning"
    title="Warning notification title"
    srTitle="Warning notification:"
  />
                <NotificationDrawerListItemBody timestamp="20 minutes ago">
                  This is a warning notification description.
                </NotificationDrawerListItemBody>
              </NotificationDrawerListItem>
              <NotificationDrawerListItem variant="success">
                <NotificationDrawerListItemHeader
    variant="success"
    title="Success notification title"
    srTitle="Success notification:"
  />
                <NotificationDrawerListItemBody timestamp="30 minutes ago">
                  This is a success notification description.
                </NotificationDrawerListItemBody>
              </NotificationDrawerListItem>
            </NotificationDrawerList>
          </NotificationDrawerGroup>
          <NotificationDrawerGroup
    title="Third notification group"
    isExpanded={thirdGroupExpanded}
    count={0}
    isRead={true}
    onExpand={toggleThirdDrawer}
  >
            <NotificationDrawerList
    isHidden={!thirdGroupExpanded}
    aria-label="Notifications in the third lightweight group"
  >
              <EmptyState
    headingLevel="h2"
    titleText="No alerts found"
    icon={RhMicronsSearchIcon}
    variant={EmptyStateVariant.full}
  >
                <EmptyStateBody>
                  There are currently no critical alerts firing. There may be firing alerts of other severities or
                  silenced critical alerts however.
                </EmptyStateBody>
                <EmptyStateFooter>
                  <EmptyStateActions>
                    <Button variant="link">Action</Button>
                  </EmptyStateActions>
                </EmptyStateFooter>
              </EmptyState>
            </NotificationDrawerList>
          </NotificationDrawerGroup>
        </NotificationDrawerGroupList>
      </NotificationDrawerBody>
    </NotificationDrawer>;
};

export default NotificationDrawerLightweight;
