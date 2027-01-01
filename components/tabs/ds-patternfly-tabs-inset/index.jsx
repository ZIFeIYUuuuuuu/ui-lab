import React from "react";
import { useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
export const TabsInset = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  const [isBox, setIsBox] = useState(false);
  const handleTabClick = (event, tabIndex) => {
    setActiveTabKey(tabIndex);
  };
  const toggleBox = (checked) => {
    setIsBox(checked);
  };
  return <div>
      <Tabs
    activeKey={activeTabKey}
    onSelect={handleTabClick}
    inset={{
      default: "insetNone",
      md: "insetSm",
      xl: "insetLg",
      "2xl": "inset2xl"
    }}
    isBox={isBox}
    aria-label="Tabs in the inset example"
    role="region"
  >
        <Tab eventKey={0} title={<TabTitleText>Users</TabTitleText>} aria-label="Inset example content users">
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
      </Tabs>
      <div style={{ marginTop: "20px" }}>
        <Checkbox
    label="isBox"
    isChecked={isBox}
    onChange={(_event, checked) => toggleBox(checked)}
    aria-label="show box variation checkbox with inset"
    id="toggle-box-inset"
    name="toggle-box-inset"
  />
      </div>
    </div>;
};

export default TabsInset;
