import React from "react";
import { useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { Tooltip } from "@patternfly/react-core/dist/esm/components/Tooltip/Tooltip.js";
export const TabsDefault = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  const [isBox, setIsBox] = useState(false);
  const handleTabClick = (event, tabIndex) => {
    setActiveTabKey(tabIndex);
  };
  const toggleBox = (checked) => {
    setIsBox(checked);
  };
  const tooltip = <Tooltip content="Aria-disabled tabs are like disabled tabs, but focusable. Allows for tooltip support." />;
  return <div>
      <Tabs
    activeKey={activeTabKey}
    onSelect={handleTabClick}
    isBox={isBox}
    aria-label="Tabs in the default example"
    role="region"
  >
        <Tab eventKey={0} title={<TabTitleText>Users</TabTitleText>} aria-label="Default content - users">
          Users
        </Tab>
        <Tab eventKey={1} title={<TabTitleText>Containers</TabTitleText>}>
          Containers
        </Tab>
        <Tab eventKey={2} title={<TabTitleText>Database</TabTitleText>}>
          Database
        </Tab>
        <Tab eventKey={3} title={<TabTitleText>Disabled</TabTitleText>} isDisabled>
          Disabled
        </Tab>
        <Tab eventKey={4} title={<TabTitleText>ARIA Disabled</TabTitleText>} isAriaDisabled>
          ARIA Disabled
        </Tab>
        <Tab tooltip={tooltip} eventKey={5} title={<TabTitleText>ARIA Disabled (Tooltip)</TabTitleText>} isAriaDisabled>
          ARIA Disabled (Tooltip)
        </Tab>
      </Tabs>
      <div style={{ marginTop: "20px" }}>
        <Checkbox
    label="isBox"
    isChecked={isBox}
    onChange={(_event, checked) => toggleBox(checked)}
    aria-label="show box variation checkbox"
    id="toggle-box-default"
    name="toggle-box-default"
  />
      </div>
    </div>;
};

export default TabsDefault;
