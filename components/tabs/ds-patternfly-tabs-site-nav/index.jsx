import React from "react";
import { useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
export const TabsSiteNav = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  const handleTabClick = (event, tabIndex) => {
    setActiveTabKey(tabIndex);
  };
  return <Tabs
    activeKey={activeTabKey}
    onSelect={handleTabClick}
    isNav={true}
    aria-label="Site navigation with nav styling example"
  >
      <Tab eventKey={0} title={<TabTitleText>Users</TabTitleText>} href="#users" aria-label="Nav element content users">
        Users
      </Tab>
      <Tab eventKey={1} title={<TabTitleText>Containers</TabTitleText>} href="#containers">
        Containers
      </Tab>
      <Tab eventKey={2} title={<TabTitleText>Database</TabTitleText>} href="#database">
        Database
      </Tab>
      <Tab eventKey={3} title={<TabTitleText>Disabled</TabTitleText>} isDisabled href="#disabled">
        Disabled
      </Tab>
      <Tab eventKey={4} title={<TabTitleText>ARIA Disabled</TabTitleText>} isAriaDisabled href="#aria-disabled">
        ARIA Disabled
      </Tab>
      <Tab eventKey={6} title={<TabTitleText>Network</TabTitleText>} href="#network">
        Network
      </Tab>
    </Tabs>;
};

export default TabsSiteNav;
