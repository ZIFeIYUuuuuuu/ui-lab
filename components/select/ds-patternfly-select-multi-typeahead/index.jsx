import React from "react";
import { useEffect, useRef, useState } from "react";
import { Select } from "@patternfly/react-core/dist/esm/components/Select/Select.js";
import { SelectOption } from "@patternfly/react-core/dist/esm/components/Select/SelectOption.js";
import { SelectList } from "@patternfly/react-core/dist/esm/components/Select/SelectList.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import { TextInputGroup } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroup.js";
import { TextInputGroupMain } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupMain.js";
import { TextInputGroupUtilities } from "@patternfly/react-core/dist/esm/components/TextInputGroup/TextInputGroupUtilities.js";
import { Label } from "@patternfly/react-core/dist/esm/components/Label/Label.js";
import { LabelGroup } from "@patternfly/react-core/dist/esm/components/Label/LabelGroup.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import RhMicronsCloseIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-close-icon";
const initialSelectOptions = [
  { value: "Alabama", children: "Alabama" },
  { value: "Florida", children: "Florida" },
  { value: "New Jersey", children: "New Jersey" },
  { value: "New Mexico", children: "New Mexico" },
  { value: "New York", children: "New York" },
  { value: "North Carolina", children: "North Carolina" }
];
export const SelectMultiTypeahead = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [selected, setSelected] = useState([]);
  const [selectOptions, setSelectOptions] = useState(initialSelectOptions);
  const [focusedItemIndex, setFocusedItemIndex] = useState(null);
  const [activeItemId, setActiveItemId] = useState(null);
  const textInputRef = useRef(void 0);
  const NO_RESULTS = "no results";
  useEffect(() => {
    let newSelectOptions = initialSelectOptions;
    if (inputValue) {
      newSelectOptions = initialSelectOptions.filter(
        (menuItem) => String(menuItem.children).toLowerCase().includes(inputValue.toLowerCase())
      );
      if (!newSelectOptions.length) {
        newSelectOptions = [
          { isAriaDisabled: true, children: `No results found for "${inputValue}"`, value: NO_RESULTS }
        ];
      }
      if (!isOpen) {
        setIsOpen(true);
      }
    }
    setSelectOptions(newSelectOptions);
  }, [inputValue]);
  const createItemId = (value) => `select-multi-typeahead-${value.replace(" ", "-")}`;
  const setActiveAndFocusedItem = (itemIndex) => {
    setFocusedItemIndex(itemIndex);
    const focusedItem = selectOptions[itemIndex];
    setActiveItemId(createItemId(focusedItem.value));
  };
  const resetActiveAndFocusedItem = () => {
    setFocusedItemIndex(null);
    setActiveItemId(null);
  };
  const closeMenu = () => {
    setIsOpen(false);
    resetActiveAndFocusedItem();
  };
  const onInputClick = () => {
    if (!isOpen) {
      setIsOpen(true);
    } else if (!inputValue) {
      closeMenu();
    }
  };
  const onSelect = (value) => {
    if (value && value !== NO_RESULTS) {
      console.log("selected", value);
      setSelected(
        selected.includes(value) ? selected.filter((selection) => selection !== value) : [...selected, value]
      );
    }
    textInputRef.current?.focus();
  };
  const onTextInputChange = (_event, value) => {
    setInputValue(value);
    resetActiveAndFocusedItem();
  };
  const handleMenuArrowKeys = (key) => {
    let indexToFocus = 0;
    if (!isOpen) {
      setIsOpen(true);
    }
    if (selectOptions.every((option) => option.isDisabled)) {
      return;
    }
    if (key === "ArrowUp") {
      if (focusedItemIndex === null || focusedItemIndex === 0) {
        indexToFocus = selectOptions.length - 1;
      } else {
        indexToFocus = focusedItemIndex - 1;
      }
      while (selectOptions[indexToFocus].isDisabled) {
        indexToFocus--;
        if (indexToFocus === -1) {
          indexToFocus = selectOptions.length - 1;
        }
      }
    }
    if (key === "ArrowDown") {
      if (focusedItemIndex === null || focusedItemIndex === selectOptions.length - 1) {
        indexToFocus = 0;
      } else {
        indexToFocus = focusedItemIndex + 1;
      }
      while (selectOptions[indexToFocus].isDisabled) {
        indexToFocus++;
        if (indexToFocus === selectOptions.length) {
          indexToFocus = 0;
        }
      }
    }
    setActiveAndFocusedItem(indexToFocus);
  };
  const onInputKeyDown = (event) => {
    const focusedItem = focusedItemIndex !== null ? selectOptions[focusedItemIndex] : null;
    switch (event.key) {
      case "Enter":
        if (isOpen && focusedItem && focusedItem.value !== NO_RESULTS && !focusedItem.isAriaDisabled) {
          onSelect(focusedItem.value);
        }
        if (!isOpen) {
          setIsOpen(true);
        }
        break;
      case "ArrowUp":
      case "ArrowDown":
        event.preventDefault();
        handleMenuArrowKeys(event.key);
        break;
    }
  };
  const onToggleClick = () => {
    setIsOpen(!isOpen);
    textInputRef?.current?.focus();
  };
  const onClearButtonClick = () => {
    setSelected([]);
    setInputValue("");
    resetActiveAndFocusedItem();
    textInputRef?.current?.focus();
  };
  const toggle = (toggleRef) => <MenuToggle
    aria-haspopup="listbox"
    variant="typeahead"
    aria-label="Multi typeahead menu toggle"
    onClick={onToggleClick}
    innerRef={toggleRef}
    isExpanded={isOpen}
    isFullWidth
  >
      <TextInputGroup isPlain>
        <TextInputGroupMain
    value={inputValue}
    onClick={onInputClick}
    onChange={onTextInputChange}
    onKeyDown={onInputKeyDown}
    id="multi-typeahead-select-input"
    autoComplete="off"
    innerRef={textInputRef}
    placeholder="Select a state"
    {...activeItemId && { "aria-activedescendant": activeItemId }}
    role="combobox"
    isExpanded={isOpen}
    aria-controls="select-multi-typeahead-listbox"
  >
          <LabelGroup aria-label="Current selections">
            {selected.map((selection, index) => <Label
    key={index}
    variant="outline"
    onClose={(ev) => {
      ev.stopPropagation();
      onSelect(selection);
    }}
  >
                {selection}
              </Label>)}
          </LabelGroup>
        </TextInputGroupMain>
        <TextInputGroupUtilities {...selected.length === 0 ? { style: { display: "none" } } : {}}>
          <Button
    variant="plain"
    onClick={onClearButtonClick}
    aria-label="Clear input value"
    icon={<RhMicronsCloseIcon />}
  />
        </TextInputGroupUtilities>
      </TextInputGroup>
    </MenuToggle>;
  return <Select
    id="multi-typeahead-select"
    isOpen={isOpen}
    selected={selected}
    onSelect={(_event, selection) => onSelect(selection)}
    onOpenChange={(isOpen2) => {
      !isOpen2 && closeMenu();
    }}
    toggle={toggle}
    variant="typeahead"
  >
      <SelectList isAriaMultiselectable id="select-multi-typeahead-listbox">
        {selectOptions.map((option, index) => <SelectOption
    key={option.value || option.children}
    isFocused={focusedItemIndex === index}
    className={option.className}
    id={createItemId(option.value)}
    {...option}
    ref={null}
  />)}
      </SelectList>
    </Select>;
};

export default SelectMultiTypeahead;
