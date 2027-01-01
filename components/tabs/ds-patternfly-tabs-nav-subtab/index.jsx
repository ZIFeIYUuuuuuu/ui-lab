import React from "react";
import { useState } from "react";
import { Tabs, TabsComponent } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
export const TabsNavSubtab = () => {
  const [activeTabKey1, setActiveTabKey1] = useState(0);
  const [activeTabKey2, setActiveTabKey2] = useState(0);
  const handleTabClickFirst = (event, tabIndex) => {
    setActiveTabKey1(tabIndex);
  };
  const handleTabClickSecond = (event, tabIndex) => {
    setActiveTabKey2(tabIndex);
  };
  return <Tabs
    activeKey={activeTabKey1}
    onSelect={handleTabClickFirst}
    component={TabsComponent.nav}
    aria-label="Tabs in the sub tabs with nav element example"
    tabListAriaLabel="Primary"
  >
      <Tab eventKey={0} title={<TabTitleText>Users</TabTitleText>} href="#" aria-label="Subtabs with nav content users">
        <Tabs
    activeKey={activeTabKey2}
    isSubtab
    onSelect={handleTabClickSecond}
    aria-label="Local secondary"
    component={TabsComponent.nav}
    tabListAriaLabel="Users"
  >
          <Tab eventKey={20} title={<TabTitleText>Item 1</TabTitleText>} href="#">
            Item 1 item section
          </Tab>
          <Tab eventKey={21} title={<TabTitleText>Item 2</TabTitleText>} href="#">
            Item 2 section
          </Tab>
          <Tab eventKey={22} title={<TabTitleText>Item 3</TabTitleText>} href="#">
            Item 3 section
          </Tab>
          <Tab eventKey={3} title={<TabTitleText>Disabled</TabTitleText>} isDisabled href="#">
            Disabled
          </Tab>
          <Tab eventKey={4} title={<TabTitleText>ARIA Disabled</TabTitleText>} isAriaDisabled href="#">
            ARIA Disabled
          </Tab>
          <Tab eventKey={25} title={<TabTitleText>Item 6</TabTitleText>} href="#">
            Item 6 section
          </Tab>
        </Tabs>
      </Tab>
      <Tab eventKey={1} title={<TabTitleText>Containers</TabTitleText>} href="#">
        Containers
      </Tab>
      <Tab eventKey={2} title={<TabTitleText>Database</TabTitleText>} href="#">
        Database
      </Tab>
      <Tab eventKey={3} title={<TabTitleText>Disabled</TabTitleText>} isDisabled href="#">
        Disabled
      </Tab>
      <Tab eventKey={4} title={<TabTitleText>ARIA Disabled</TabTitleText>} isAriaDisabled href="#">
        ARIA Disabled
      </Tab>
      <Tab eventKey={6} title={<TabTitleText>Network</TabTitleText>} href="#">
        Network
      </Tab>
    </Tabs>;
};

export default TabsNavSubtab;
