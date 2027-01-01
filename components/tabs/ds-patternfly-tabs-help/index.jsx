import React from "react";
import { createRef, useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
import { TabAction } from "@patternfly/react-core/dist/esm/components/Tabs/TabAction.js";
import { Popover } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
import RhUiQuestionMarkCircleIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-question-mark-circle-icon";
export const TabsHelp = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  const tabs = ["Users", "Containers", "Database", "Disabled", "ARIA disabled", "Help disabled"];
  const helpPopover = (header, popoverRef) => <Popover
    headerContent={<div>{header}</div>}
    bodyContent={<div>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam id feugiat augue, nec fringilla turpis.
        </div>}
    footerContent="Popover footer"
    triggerRef={popoverRef}
  />;
  return <Tabs
    activeKey={activeTabKey}
    onSelect={(event, tabIndex) => setActiveTabKey(tabIndex)}
    aria-label="Tabs in the help action example"
    role="region"
  >
      {tabs.map((tab, index) => {
    const ref = createRef();
    return <Tab
      key={index}
      eventKey={index}
      aria-label={`Help action content - ${tab}`}
      title={<TabTitleText>{tab}</TabTitleText>}
      {...tab === "Disabled" && { isDisabled: true }}
      {...tab === "ARIA disabled" && { isAriaDisabled: true }}
      actions={<>
                <TabAction
        aria-label={`Help action for ${tab}`}
        ref={ref}
        {...tab === "Help disabled" && { isDisabled: true }}
      >
                  <RhUiQuestionMarkCircleIcon />
                </TabAction>
                {helpPopover(`Help popover for ${tab}`, ref)}
              </>}
    >
            {tab}
          </Tab>;
  })}
    </Tabs>;
};

export default TabsHelp;
