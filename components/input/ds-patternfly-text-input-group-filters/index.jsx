import React from "react";
import { useState } from "react";
import { TextInputGroup } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroup.js";
import { TextInputGroupMain } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupMain.js";
import { TextInputGroupUtilities } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupUtilities.js";
import { Label } from "@patternfly/react-core/dist/esm/components/Label/Label.js";
import { LabelGroup } from "@patternfly/react-core/dist/esm/components/Label/LabelGroup.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import RhMicronsSearchIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-search-icon";
import RhMicronsCloseIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-close-icon";
export const TextInputGroupFilters = () => {
  const [inputValue, setInputValue] = useState("");
  const [currentChips, setCurrentChips] = useState([
    "chip one",
    "chip two",
    "chip three",
    "chip four",
    "chip five",
    "chip six",
    "chip seven",
    "chip eight",
    "chip nine",
    "chip ten",
    "chip eleven",
    "chip twelve",
    "chip thirteen",
    "chip fourteen"
  ]);
  const showSearchIcon = !currentChips.length;
  const handleInputChange = (_event, value) => {
    setInputValue(value);
  };
  const deleteChip = (chipToDelete) => {
    const newChips = currentChips.filter((chip) => !Object.is(chip, chipToDelete));
    setCurrentChips(newChips);
  };
  const showClearButton = !!inputValue || !!currentChips.length;
  const showUtilities = showClearButton;
  const clearChipsAndInput = () => {
    setCurrentChips([]);
    setInputValue("");
  };
  return <TextInputGroup>
      <TextInputGroupMain
    icon={showSearchIcon && <RhMicronsSearchIcon />}
    value={inputValue}
    onChange={handleInputChange}
  >
        <LabelGroup>
          {currentChips.map((currentChip) => <Label key={currentChip} variant="outline" onClose={() => deleteChip(currentChip)}>
              {currentChip}
            </Label>)}
        </LabelGroup>
      </TextInputGroupMain>
      {showUtilities && <TextInputGroupUtilities>
          {showClearButton && <Button
    variant="plain"
    onClick={clearChipsAndInput}
    aria-label="Clear button and input"
    icon={<RhMicronsCloseIcon />}
  />}
        </TextInputGroupUtilities>}
    </TextInputGroup>;
};

export default TextInputGroupFilters;
