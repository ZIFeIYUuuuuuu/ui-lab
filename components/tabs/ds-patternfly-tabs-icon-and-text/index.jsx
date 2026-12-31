import React from "react";
import { useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
import { TabTitleIcon } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleIcon.js";
import RhUiUsersFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-users-fill-icon";
import RhUiContainerFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-container-fill-icon";
import DatabaseIcon from "@patternfly/react-icons/dist/esm/icons/database-icon";
import RhUiServerStackFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-server-stack-fill-icon";
import RhUiLaptopFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-laptop-fill-icon";
import RhUiInfrastructureFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-infrastructure-fill-icon";
export const TabsIconAndText = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  const handleTabClick = (event, tabIndex) => {
    setActiveTabKey(tabIndex);
  };
  return <Tabs
    activeKey={activeTabKey}
    onSelect={handleTabClick}
    aria-label="Tabs in the icons and text example"
    role="region"
  >
      <Tab
    eventKey={0}
    title={<>
            <TabTitleIcon>
              <RhUiUsersFillIcon />
            </TabTitleIcon>{" "}
            <TabTitleText>Users</TabTitleText>{" "}
          </>}
    aria-label="icons and text content"
  >
        Users
      </Tab>
      <Tab
    eventKey={1}
    title={<>
            <TabTitleIcon>
              <RhUiContainerFillIcon />
            </TabTitleIcon>{" "}
            <TabTitleText>Containers</TabTitleText>{" "}
          </>}
  >
        Containers
      </Tab>
      <Tab
    eventKey={2}
    title={<>
            <TabTitleIcon>
              <DatabaseIcon />
            </TabTitleIcon>{" "}
            <TabTitleText>Database</TabTitleText>{" "}
          </>}
  >
        Database
      </Tab>
      <Tab
    eventKey={3}
    title={<>
            <TabTitleIcon>
              <RhUiServerStackFillIcon />
            </TabTitleIcon>{" "}
            <TabTitleText>Server</TabTitleText>{" "}
          </>}
  >
        Server
      </Tab>
      <Tab
    eventKey={4}
    title={<>
            <TabTitleIcon>
              <RhUiLaptopFillIcon />
            </TabTitleIcon>{" "}
            <TabTitleText>System</TabTitleText>{" "}
          </>}
  >
        System
      </Tab>
      <Tab
    eventKey={6}
    title={<>
            <TabTitleIcon>
              <RhUiInfrastructureFillIcon />
            </TabTitleIcon>{" "}
            <TabTitleText>Network</TabTitleText>{" "}
          </>}
  >
        Network
      </Tab>
    </Tabs>;
};

export default TabsIconAndText;
