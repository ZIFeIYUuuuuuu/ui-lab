import React from "react";
import { useEffect, useRef, useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabTitleText } from "@patternfly/react-core/dist/esm/components/Tabs/TabTitleText.js";
export const TabsDynamic = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  const [tabs, setTabs] = useState(["Terminal 1", "Terminal 2", "Terminal 3"]);
  const [newTabNumber, setNewTabNumber] = useState(4);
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
  const onAdd = () => {
    setTabs([...tabs, `Terminal ${newTabNumber}`]);
    setActiveTabKey(tabs.length);
    setNewTabNumber(newTabNumber + 1);
  };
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
    onClose={onClose}
    onAdd={onAdd}
    aria-label="Tabs in the addable/closeable example"
    addButtonAriaLabel="Add new tab"
    role="region"
    ref={tabComponentRef}
  >
      {tabs.map((tab, index) => <Tab
    key={index}
    eventKey={index}
    aria-label={`Dynamic ${tab}`}
    title={<TabTitleText>{tab}</TabTitleText>}
    closeButtonAriaLabel={`Close ${tab}`}
    isCloseDisabled={tabs.length === 1}
  >
          {tab}
        </Tab>)}
    </Tabs>;
};

export default TabsDynamic;
