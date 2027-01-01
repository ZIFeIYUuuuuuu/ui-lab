import React from "react";
import { useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
export const TabsVerticalExpandable = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const handleTabClick = (event, tabIndex) => {
    setActiveTabKey(tabIndex);
  };
  const onToggle = (_event, isExpanded2) => {
    setIsExpanded(isExpanded2);
  };
  return <Tabs
    activeKey={activeTabKey}
    onSelect={handleTabClick}
    isVertical
    expandable={{ default: "expandable", md: "nonExpandable", lg: "expandable" }}
    isExpanded={isExpanded}
    onToggle={onToggle}
    toggleText="Containers"
    aria-label="Tabs in the vertical expandable example"
    role="region"
  >
      <Tab eventKey={0} title={<TabTitleText>Users</TabTitleText>} aria-label="Vertical expandable content users">
        Users
      </Tab>
      <Tab eventKey={1} title={<TabTitleText>Containers</TabTitleText>}>
        Containers
      </Tab>
      <Tab eventKey={2} title={<TabTitleText>Database</TabTitleText>}>
        Database
      </Tab>
      <Tab eventKey={3} title={<TabTitleText>Server</TabTitleText>}>
        Server
      </Tab>
      <Tab eventKey={4} title={<TabTitleText>System</TabTitleText>}>
        System
      </Tab>
      <Tab eventKey={6} title={<TabTitleText>Network</TabTitleText>}>
        Network
      </Tab>
    </Tabs>;
};

export default TabsVerticalExpandable;
