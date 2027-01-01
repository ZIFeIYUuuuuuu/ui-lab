import React from "react";
import { useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
export const TabsSubtabs = () => {
  const [activeTabKey1, setActiveTabKey1] = useState(0);
  const [activeTabKey2, setActiveTabKey2] = useState(0);
  const [isBox, setIsBox] = useState(false);
  const handleTabClickFirst = (event, tabIndex) => {
    setActiveTabKey1(tabIndex);
  };
  const handleTabClickSecond = (event, tabIndex) => {
    setActiveTabKey2(tabIndex);
  };
  const toggleBox = (checked) => {
    setIsBox(checked);
  };
  return <div>
      <Tabs
    activeKey={activeTabKey1}
    onSelect={handleTabClickFirst}
    isBox={isBox}
    aria-label="Tabs in the tabs with subtabs example"
    tabListAriaLabel="Primary"
    role="region"
  >
        <Tab eventKey={0} title={<TabTitleText>Users</TabTitleText>} aria-label="Tabs with subtabs content users">
          <Tabs
    aria-label="subtabs for users"
    role="region"
    activeKey={activeTabKey2}
    isSubtab
    tabListAriaLabel="Users"
    onSelect={handleTabClickSecond}
  >
            <Tab eventKey={20} title={<TabTitleText>Subtab item 1</TabTitleText>}>
              Subtab item 1 item section
            </Tab>
            <Tab eventKey={21} title={<TabTitleText>Subtab item 2</TabTitleText>}>
              Subtab item 2 section
            </Tab>
            <Tab eventKey={22} title={<TabTitleText>Subtab item 3</TabTitleText>}>
              Subtab item 3 section
            </Tab>
            <Tab eventKey={23} title={<TabTitleText>Subtab item 4</TabTitleText>}>
              Subtab item 4 section
            </Tab>
            <Tab eventKey={24} title={<TabTitleText>Subtab item 5</TabTitleText>}>
              Subtab item 5 section
            </Tab>
            <Tab eventKey={25} title={<TabTitleText>Subtab item 6</TabTitleText>}>
              Subtab item 6 section
            </Tab>
            <Tab eventKey={26} title={<TabTitleText>Subtab item 7</TabTitleText>}>
              Subtab item 7 section
            </Tab>
            <Tab eventKey={27} title={<TabTitleText>Subtab item 8</TabTitleText>}>
              Subtab item 8 section
            </Tab>
          </Tabs>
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
        <Tab eventKey={7} title={<TabTitleText>Tab item 7</TabTitleText>}>
          Tab 7 section
        </Tab>
        <Tab eventKey={8} title={<TabTitleText>Tab item 8</TabTitleText>}>
          Tab 8 section
        </Tab>
        <Tab eventKey={9} title={<TabTitleText>Tab item 9</TabTitleText>}>
          Tab 9 section
        </Tab>
        <Tab eventKey={10} title={<TabTitleText>Tab item 10</TabTitleText>}>
          Tab 10 section
        </Tab>
        <Tab eventKey={11} title={<TabTitleText>Tab item 11</TabTitleText>}>
          Tab 11 section
        </Tab>
      </Tabs>
      <div style={{ marginTop: "20px" }}>
        <Checkbox
    label="isBox"
    isChecked={isBox}
    onChange={(_event, checked) => toggleBox(checked)}
    aria-label="show box variation checkbox with sub tabs"
    id="toggle-box-subtab"
    name="toggle-box-subtab"
  />
      </div>
    </div>;
};

export default TabsSubtabs;
