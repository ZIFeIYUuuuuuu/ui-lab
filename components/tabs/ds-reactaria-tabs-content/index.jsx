import React from "react";
"use client";
import { Tabs, TabList, Tab, TabPanels, TabPanel } from "../../_shared/react-aria-starter/Tabs.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { useState } from "react";
import { Plus, Minus } from "lucide-react";
function Example() {
  let [tabs, setTabs] = useState([
    { id: 1, title: "Tab 1", content: "Tab body 1" },
    { id: 2, title: "Tab 2", content: "Tab body 2" },
    { id: 3, title: "Tab 3", content: "Tab body 3" }
  ]);
  let addTab = () => {
    setTabs((tabs2) => [
      ...tabs2,
      {
        id: tabs2.length + 1,
        title: `Tab ${tabs2.length + 1}`,
        content: `Tab body ${tabs2.length + 1}`
      }
    ]);
  };
  let removeTab = () => {
    if (tabs.length > 1) {
      setTabs((tabs2) => tabs2.slice(0, -1));
    }
  };
  return <Tabs style={{ width: "100%" }}>
      <div style={{ display: "flex" }}>
        <TabList
    aria-label="Dynamic tabs"
    items={tabs}
    style={{ flex: 1 }}
  >
          {(item) => <Tab>{item.title}</Tab>}
        </TabList>
        <div className="button-group">
          <Button onPress={addTab} aria-label="Add tab">
            <Plus />
          </Button>
          <Button onPress={removeTab} aria-label="Remove tab">
            <Minus />
          </Button>
        </div>
      </div>
      <TabPanels items={tabs}>
        {(item) => <TabPanel>{item.content}</TabPanel>}
      </TabPanels>
    </Tabs>;
}

export default Example;
