import React from "react";
import { createRef, Fragment, useState } from "react";
import { Tabs } from "@patternfly/react-core/dist/esm/components/Tabs/Tabs.js";
import { Tab } from "@patternfly/react-core/dist/esm/components/Tabs/Tab.js";
import { TabContent } from "@patternfly/react-core/dist/esm/components/Tabs/TabContent.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Divider } from "@patternfly/react-core/dist/esm/components/Divider/Divider.js";
export const TabsToggledSeparateContent = () => {
  const [activeTabKey, setActiveTabKey] = useState(0);
  const [isTab2Hidden, setIsTab2Hidden] = useState(false);
  const handleTabClick = (event, tabIndex) => {
    setActiveTabKey(tabIndex);
  };
  const contentRef1 = createRef();
  const contentRef2 = createRef();
  const contentRef3 = createRef();
  return <Fragment>
      <Button onClick={() => setIsTab2Hidden(!isTab2Hidden)}>{isTab2Hidden ? "Show" : "Hide"} tab 2</Button>
      <Divider style={{ paddingTop: "1rem", paddingBottom: "1rem" }} />
      <Tabs
    activeKey={activeTabKey}
    onSelect={handleTabClick}
    aria-label="Tabs in the toggled separate content example"
    role="region"
  >
        <Tab eventKey={0} title="Tab item 1" tabContentId="tab1SectionSeparateContent" tabContentRef={contentRef1} />
        {!isTab2Hidden && <Tab eventKey={1} title="Tab item 2" tabContentId="tab2SectionSeparateContent" tabContentRef={contentRef2} />}
        <Tab eventKey={2} title="Tab item 3" tabContentId="tab3SectionSeparateContent" tabContentRef={contentRef3} />
      </Tabs>
      <div>
        <TabContent
    eventKey={0}
    id="tab1SectionSeparateContent"
    ref={contentRef1}
    aria-label="This is content for the first toggled separate content tab"
  >
          Tab 1 section
        </TabContent>
        {!isTab2Hidden && <TabContent
    eventKey={1}
    id="tab2SectionSeparateContent"
    ref={contentRef2}
    aria-label="This is content for the second toggled separate content tab"
    hidden
  >
            Tab 2 section
          </TabContent>}
        <TabContent
    eventKey={2}
    id="tab3SectionSeparateContent"
    ref={contentRef3}
    aria-label="This is content for the third toggled separate content tab"
    hidden
  >
          Tab 3 section
        </TabContent>
      </div>
    </Fragment>;
};

export default TabsToggledSeparateContent;
