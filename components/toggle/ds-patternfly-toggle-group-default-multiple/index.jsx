import React from "react";
import { useState } from "react";
import { ToggleGroup } from "@patternfly/react-core/dist/esm/components/ToggleGroup/ToggleGroup.js";
import { ToggleGroupItem } from "@patternfly/react-core/dist/esm/components/ToggleGroup/ToggleGroupItem.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Stack } from "@patternfly/react-core/dist/esm/layouts/Stack/Stack.js";
import { StackItem } from "@patternfly/react-core/dist/esm/layouts/Stack/StackItem.js";
export const ToggleGroupDefaultMultiple = () => {
  const [isSelected, setIsSelected] = useState({
    "toggle-group-multiple-1": false,
    "toggle-group-multiple-2": false
  });
  const [disableAll, setDisableAll] = useState(false);
  const handleItemClick = (event, isSelected2) => {
    const id = event.currentTarget.id;
    setIsSelected((prevIsSelected) => ({ ...prevIsSelected, [id]: isSelected2 }));
  };
  const disableAllClick = () => {
    setDisableAll(!disableAll);
  };
  return <Stack hasGutter>
      <StackItem>
        <ToggleGroup areAllGroupsDisabled={disableAll} aria-label="Default with multiple selectable">
          <ToggleGroupItem
    text="Option 1"
    key={0}
    buttonId="toggle-group-multiple-1"
    isSelected={isSelected["toggle-group-multiple-1"]}
    onChange={handleItemClick}
  />
          <ToggleGroupItem
    text="Option 2"
    key={1}
    buttonId="toggle-group-multiple-2"
    isSelected={isSelected["toggle-group-multiple-2"]}
    onChange={handleItemClick}
  />
          <ToggleGroupItem text="Option 3" key={2} isDisabled />
        </ToggleGroup>
      </StackItem>
      <StackItem>
        <Button onClick={disableAllClick}>{disableAll ? "Enable back" : "Disable all"}</Button>
      </StackItem>
    </Stack>;
};

export default ToggleGroupDefaultMultiple;
