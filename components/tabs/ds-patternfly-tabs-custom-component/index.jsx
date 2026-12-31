import React from "react";
import { forwardRef, useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
const CustomTabLink = forwardRef(
  ({ onClick, ...props }, ref) => <a
    {...props}
    ref={ref}
    onClick={(event) => {
      onClick?.(event);
      event.preventDefault();
    }}
  />
);
CustomTabLink.displayName = "CustomTabLink";
export const TabsCustomComponent = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  return <Tabs
    activeKey={activeTabKey}
    onSelect={(_event, eventKey) => setActiveTabKey(eventKey)}
    isNav
    aria-label="Tabs with custom links example"
  >
      <Tab eventKey={0} title={<TabTitleText>Users</TabTitleText>} component={CustomTabLink} href="#custom-users">
        Users
      </Tab>
      <Tab
    eventKey={1}
    title={<TabTitleText>Containers</TabTitleText>}
    component={CustomTabLink}
    href="#custom-containers"
  >
        Containers
      </Tab>
      <Tab
    eventKey={2}
    title={<TabTitleText>Disabled</TabTitleText>}
    component={CustomTabLink}
    href="#custom-disabled"
    isDisabled
  />
      <Tab
    eventKey={3}
    title={<TabTitleText>ARIA disabled</TabTitleText>}
    component={CustomTabLink}
    href="#custom-aria-disabled"
    isAriaDisabled
  />
    </Tabs>;
};

export default TabsCustomComponent;
