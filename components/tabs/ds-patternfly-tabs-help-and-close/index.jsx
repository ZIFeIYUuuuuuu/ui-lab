import React from "react";
import { createRef, useEffect, useRef, useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
import { Popover } from "@patternfly/react-core/dist/esm/components/Popover/Popover.js";
import { TabAction } from "@patternfly/react-core/dist/esm/components/Tabs/TabAction.js";
import RhUiQuestionMarkCircleIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-question-mark-circle-icon";
import RhMicronsCloseIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-close-icon";
export const TabsHelpAndClose = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  const [tabs, setTabs] = useState(["Terminal 1", "Terminal 2", "Terminal 3"]);
  const tabComponentRef = useRef(void 0);
  const firstMount = useRef(true);
  const onClose = (event, tabIndex) => {
    const tabIndexNum = tabIndex;
    let nextTabIndex = activeTabKey;
    if (tabIndexNum < activeTabKey) {
      nextTabIndex = activeTabKey - 1 > 0 ? activeTabKey - 1 : 0;
    } else if (activeTabKey === tabs.length - 1) {
      nextTabIndex = tabs.length - 2 > 0 ? tabs.length - 2 : 0;
    }
    setActiveTabKey(nextTabIndex);
    setTabs(tabs.filter((tab, index) => index !== tabIndex));
  };
  const helpPopover = (header, popoverRef) => <Popover
    headerContent={<div>{header}</div>}
    bodyContent={<div>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam id feugiat augue, nec fringilla turpis.
        </div>}
    footerContent="Popover footer"
    triggerRef={popoverRef}
  />;
  useEffect(() => {
    if (firstMount.current) {
      firstMount.current = false;
      return;
    } else {
      const first = tabComponentRef.current.tabList.current.childNodes[activeTabKey];
      first && first.firstChild.focus();
    }
  }, [tabs]);
  return <Tabs
    activeKey={activeTabKey}
    onSelect={(event, tabIndex) => setActiveTabKey(tabIndex)}
    aria-label="Tabs in the help enabled and closeable example"
    role="region"
    ref={tabComponentRef}
  >
      {tabs.map((tab, index) => {
    const ref = createRef();
    return <Tab
      key={index}
      eventKey={index}
      aria-label={`Help action and closable content - ${tab}`}
      title={<TabTitleText>{tab}</TabTitleText>}
      actions={<>
                <TabAction aria-label={`Help for ${tab}`} ref={ref}>
                  <RhUiQuestionMarkCircleIcon />
                </TabAction>
                <TabAction
        aria-label={`Close ${tab}`}
        onClick={(e) => onClose(e, index)}
        isDisabled={tabs.length === 1}
      >
                  <RhMicronsCloseIcon />
                </TabAction>
                {helpPopover(`Help popover for ${tab}`, ref)}
              </>}
    >
            {tab}
          </Tab>;
  })}
    </Tabs>;
};

export default TabsHelpAndClose;
