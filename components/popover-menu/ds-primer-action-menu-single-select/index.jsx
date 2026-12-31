import React from "react";
import { ActionMenu, ActionList } from "@primer/react";
import classes from "./ActionMenu.features.stories.module.css";

const Example = () => {
  const options = [
    { name: "Fast forward" },
    { name: "Recursive" },
    { name: "Ours" },
    { name: "Octopus" },
    { name: "Resolve" },
    { name: "Subtree" }
  ];
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const selectedType = options[selectedIndex];
  return <ActionMenu>
      <ActionMenu.Button>
        <span className={classes.MutedText}>Options:</span> {selectedType.name}
      </ActionMenu.Button>
      <ActionMenu.Overlay width="auto">
        <ActionList selectionVariant="single">
          {options.map((options2, index) => <ActionList.Item key={index} selected={index === selectedIndex} onSelect={() => setSelectedIndex(index)}>
              {options2.name}
            </ActionList.Item>)}
        </ActionList>
      </ActionMenu.Overlay>
    </ActionMenu>;
};
export default Example;
