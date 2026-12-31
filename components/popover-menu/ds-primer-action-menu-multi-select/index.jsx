import React from "react";
import { ActionMenu, ActionList } from "@primer/react";

const Example = () => {
  const [options, setOptions] = React.useState([
    { name: "Show code folding buttons", selected: true },
    { name: "Wrap lines", selected: false },
    { name: "Center content", selected: false }
  ]);
  const toggle = (name) => {
    setOptions(
      options.map((option) => {
        if (option.name === name) option.selected = !option.selected;
        return option;
      })
    );
  };
  return <ActionMenu>
      <ActionMenu.Button>Display</ActionMenu.Button>
      <ActionMenu.Overlay width="auto">
        <ActionList selectionVariant="multiple">
          {options.map((options2) => <ActionList.Item key={options2.name} selected={options2.selected} onSelect={() => toggle(options2.name)}>
              {options2.name}
            </ActionList.Item>)}
        </ActionList>
      </ActionMenu.Overlay>
    </ActionMenu>;
};
export default Example;
