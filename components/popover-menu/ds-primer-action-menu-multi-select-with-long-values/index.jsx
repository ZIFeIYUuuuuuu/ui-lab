import React from "react";
import { ActionMenu, ActionList } from "@primer/react";

const Example = function MultiSelectWithLongValues2() {
    const [options, setOptions] = React.useState([
      { name: "Show code folding buttons next to all collapsible blocks of code in the editor", selected: true },
      { name: "Wrap long lines of code to fit within the available width of the editor", selected: false },
      { name: "Center the editor content to keep code readable on wide screens", selected: false }
    ]);
    return <ActionMenu>
        <ActionMenu.Button>Display</ActionMenu.Button>
        <ActionMenu.Overlay width="medium">
          <ActionList selectionVariant="multiple">
            {options.map((option) => <ActionList.Item
      key={option.name}
      selected={option.selected}
      onSelect={() => {
        setOptions(
          (previousOptions) => previousOptions.map(
            (previousOption) => previousOption.name === option.name ? { ...previousOption, selected: !previousOption.selected } : previousOption
          )
        );
      }}
    >
                {option.name}
              </ActionList.Item>)}
          </ActionList>
        </ActionMenu.Overlay>
      </ActionMenu>;
  };
export default Example;
