import { UnderlinePanels } from "@primer/react/experimental";
import React from "react";

const Example = () => {
  const tabs = ["Tab 1", "Tab 2", "Tab 3"];
  const panels = ["Panel 1", "Panel 2", "Panel 3"];
  return <UnderlinePanels aria-label="Select a tab">
      {tabs.map((tab, index) => <UnderlinePanels.Tab key={index} aria-selected={index === 0 ? true : void 0}>
          {tab}
        </UnderlinePanels.Tab>)}
      {panels.map((panel, index) => <UnderlinePanels.Panel key={index}>{panel}</UnderlinePanels.Panel>)}
    </UnderlinePanels>;
};
export default Example;
