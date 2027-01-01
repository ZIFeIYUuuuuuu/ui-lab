import React from "react";
import { useState } from "react";
import { DualListSelector } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelector.js";
import { DualListSelectorPane } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorPane.js";
import { DualListSelectorList } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorList.js";
import { DualListSelectorListItem } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorListItem.js";
import { DualListSelectorControlsWrapper } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorControlsWrapper.js";
import { DualListSelectorControl } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorControl.js";
import RhMicronsDoubleCaretLeftIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-double-caret-left-icon";
import RhMicronsCaretLeftIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-caret-left-icon";
import RhMicronsDoubleCaretRightIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-double-caret-right-icon";
import RhMicronsCaretRightIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-caret-right-icon";
export const DualListSelectorBasic = () => {
  const [availableOptions, setAvailableOptions] = useState([
    { text: "Option 1", selected: false, isVisible: true },
    { text: "Option 2", selected: false, isVisible: true },
    { text: "Option 3", selected: false, isVisible: true },
    { text: "Option 4", selected: false, isVisible: true }
  ]);
  const [chosenOptions, setChosenOptions] = useState([]);
  const moveSelected = (fromAvailable) => {
    const sourceOptions = fromAvailable ? availableOptions : chosenOptions;
    const destinationOptions = fromAvailable ? chosenOptions : availableOptions;
    for (let i = 0; i < sourceOptions.length; i++) {
      const option = sourceOptions[i];
      if (option.selected && option.isVisible) {
        sourceOptions.splice(i, 1);
        destinationOptions.push(option);
        option.selected = false;
        i--;
      }
    }
    if (fromAvailable) {
      setAvailableOptions([...sourceOptions]);
      setChosenOptions([...destinationOptions]);
    } else {
      setChosenOptions([...sourceOptions]);
      setAvailableOptions([...destinationOptions]);
    }
  };
  const moveAll = (fromAvailable) => {
    if (fromAvailable) {
      setChosenOptions([...availableOptions.filter((option) => option.isVisible), ...chosenOptions]);
      setAvailableOptions([...availableOptions.filter((option) => !option.isVisible)]);
    } else {
      setAvailableOptions([...chosenOptions.filter((option) => option.isVisible), ...availableOptions]);
      setChosenOptions([...chosenOptions.filter((option) => !option.isVisible)]);
    }
  };
  const onOptionSelect = (event, index, isChosen) => {
    if (isChosen) {
      const newChosen = [...chosenOptions];
      newChosen[index].selected = !chosenOptions[index].selected;
      setChosenOptions(newChosen);
    } else {
      const newAvailable = [...availableOptions];
      newAvailable[index].selected = !availableOptions[index].selected;
      setAvailableOptions(newAvailable);
    }
  };
  return <DualListSelector>
      <DualListSelectorPane
    title="Available options"
    status={`${availableOptions.filter((option) => option.selected && option.isVisible).length} of ${availableOptions.filter((option) => option.isVisible).length} options selected`}
  >
        <DualListSelectorList>
          {availableOptions.map(
    (option, index) => option.isVisible ? <DualListSelectorListItem
      key={index}
      isSelected={option.selected}
      id={`basic-available-option-${index}`}
      onOptionSelect={(e) => onOptionSelect(e, index, false)}
    >
                {option.text}
              </DualListSelectorListItem> : null
  )}
        </DualListSelectorList>
      </DualListSelectorPane>
      <DualListSelectorControlsWrapper>
        <DualListSelectorControl
    isDisabled={!availableOptions.some((option) => option.selected)}
    onClick={() => moveSelected(true)}
    aria-label="Add selected"
    icon={<RhMicronsCaretRightIcon />}
  />
        <DualListSelectorControl
    isDisabled={availableOptions.length === 0}
    onClick={() => moveAll(true)}
    aria-label="Add all"
    icon={<RhMicronsDoubleCaretRightIcon />}
  />
        <DualListSelectorControl
    isDisabled={chosenOptions.length === 0}
    onClick={() => moveAll(false)}
    aria-label="Remove all"
    icon={<RhMicronsDoubleCaretLeftIcon />}
  />
        <DualListSelectorControl
    onClick={() => moveSelected(false)}
    isDisabled={!chosenOptions.some((option) => option.selected)}
    aria-label="Remove selected"
    icon={<RhMicronsCaretLeftIcon />}
  />
      </DualListSelectorControlsWrapper>
      <DualListSelectorPane
    title="Chosen options"
    status={`${chosenOptions.filter((option) => option.selected && option.isVisible).length} of ${chosenOptions.filter((option) => option.isVisible).length} options selected`}
    isChosen
  >
        <DualListSelectorList>
          {chosenOptions.map(
    (option, index) => option.isVisible ? <DualListSelectorListItem
      key={index}
      isSelected={option.selected}
      id={`composable-basic-chosen-option-${index}`}
      onOptionSelect={(e) => onOptionSelect(e, index, true)}
    >
                {option.text}
              </DualListSelectorListItem> : null
  )}
        </DualListSelectorList>
      </DualListSelectorPane>
    </DualListSelector>;
};

export default DualListSelectorBasic;
