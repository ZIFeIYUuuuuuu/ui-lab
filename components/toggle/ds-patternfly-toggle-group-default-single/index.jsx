import React from "react";
import { useState } from "react";
import { ToggleGroup } from "@patternfly/react-core/dist/esm/components/ToggleGroup/ToggleGroup.js";
import { ToggleGroupItem } from "@patternfly/react-core/dist/esm/components/ToggleGroup/ToggleGroupItem.js";
export const ToggleGroupDefaultSingle = () => {
  const [isSelected, setIsSelected] = useState("");
  const handleItemClick = (event, _isSelected) => {
    const id = event.currentTarget.id;
    setIsSelected(isSelected === id ? "" : id);
  };
  return <ToggleGroup aria-label="Default with single selectable">
      <ToggleGroupItem
    text="Option 1"
    buttonId="toggle-group-single-1"
    isSelected={isSelected === "toggle-group-single-1"}
    onChange={handleItemClick}
  />
      <ToggleGroupItem
    text="Option 2"
    buttonId="toggle-group-single-2"
    isSelected={isSelected === "toggle-group-single-2"}
    onChange={handleItemClick}
  />
      <ToggleGroupItem
    text="Option 3"
    buttonId="toggle-group-single-3"
    isSelected={isSelected === "toggle-group-single-3"}
    onChange={handleItemClick}
  />
    </ToggleGroup>;
};

export default ToggleGroupDefaultSingle;
