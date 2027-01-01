import React from "react";
import { Fragment, useState } from "react";
import { Button, ButtonVariant } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { Checkbox } from "@patternfly/react-core/dist/esm/components/Checkbox/Checkbox.js";
import { Dropdown } from "@patternfly/react-core/dist/esm/components/Dropdown/Dropdown.js";
import { DropdownList } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownList.js";
import { DropdownItem } from "@patternfly/react-core/dist/esm/components/Dropdown/DropdownItem.js";
import { DualListSelector } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelector.js";
import { DualListSelectorPane } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorPane.js";
import { DualListSelectorList } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorList.js";
import { DualListSelectorListItem } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorListItem.js";
import { DualListSelectorControlsWrapper } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorControlsWrapper.js";
import { DualListSelectorControl } from "@patternfly/react-core/dist/esm/components/DualListSelector/DualListSelectorControl.js";
import { SearchInput } from "@patternfly/react-core/dist/esm/components/SearchInput/SearchInput.js";
import { EmptyState, EmptyStateVariant } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyState.js";
import { EmptyStateFooter } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyStateFooter.js";
import { EmptyStateBody } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyStateBody.js";
import { EmptyStateActions } from "@patternfly/react-core/dist/esm/components/EmptyState/EmptyStateActions.js";
import { MenuToggle } from "@patternfly/react-core/dist/esm/components/MenuToggle/MenuToggle.js";
import RhMicronsDoubleCaretLeftIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-double-caret-left-icon";
import RhMicronsCaretLeftIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-caret-left-icon";
import RhMicronsCaretRightIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-caret-right-icon";
import RhMicronsDoubleCaretRightIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-double-caret-right-icon";
import RhMicronsSortDownSmallToLargeIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-sort-down-small-to-large-icon";
import RhUiEllipsisVerticalFillIcon from "@patternfly/react-icons/dist/esm/icons/rh-ui-ellipsis-vertical-fill-icon";
import RhMicronsSearchIcon from "@patternfly/react-icons/dist/esm/icons/rh-microns-search-icon";
export const DualListSelectorComplexOptionsActionsNext = () => {
  const [availableOptions, setAvailableOptions] = useState([
    { text: "Option 1", selected: false, isVisible: true },
    { text: "Option 2", selected: false, isVisible: true },
    { text: "Option 3", selected: false, isVisible: true },
    { text: "Option 4", selected: false, isVisible: true }
  ]);
  const [chosenOptions, setChosenOptions] = useState([]);
  const [isAvailableKebabOpen, setIsAvailableKebabOpen] = useState(false);
  const [isChosenKebabOpen, setIsChosenKebabOpen] = useState(false);
  const [availableFilter, setAvailableFilter] = useState("");
  const [chosenFilter, setChosenFilter] = useState("");
  const [isDisabled, setIsDisabled] = useState(false);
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
  const onFilterChange = (value, isAvailable) => {
    isAvailable ? setAvailableFilter(value) : setChosenFilter(value);
    const toFilter = isAvailable ? [...availableOptions] : [...chosenOptions];
    toFilter.forEach((option) => {
      option.isVisible = value === "" || option.text.toLowerCase().includes(value.toLowerCase());
    });
  };
  const buildSearchInput = (isAvailable) => <SearchInput
    value={isAvailable ? availableFilter : chosenFilter}
    onChange={(_event, value) => onFilterChange(value, isAvailable)}
    onClear={() => onFilterChange("", isAvailable)}
    isDisabled={isDisabled}
    aria-label={isAvailable ? "Search available options" : "Search chosen options"}
  />;
  const buildSort = (isAvailable) => {
    const onSort = () => {
      const toSort = isAvailable ? [...availableOptions] : [...chosenOptions];
      toSort.sort((a, b) => {
        if (a.text > b.text) {
          return 1;
        }
        if (a.text < b.text) {
          return -1;
        }
        return 0;
      });
      if (isAvailable) {
        setAvailableOptions(toSort);
      } else {
        setChosenOptions(toSort);
      }
    };
    const onToggle = (pane) => {
      if (pane === "available") {
        setIsAvailableKebabOpen(!isAvailableKebabOpen);
      } else {
        setIsChosenKebabOpen(!isChosenKebabOpen);
      }
    };
    return isAvailable ? [
      <Button
        variant={ButtonVariant.plain}
        onClick={onSort}
        aria-label="Sort Available"
        key="availableSortButton"
        isDisabled={isDisabled}
        icon={<RhMicronsSortDownSmallToLargeIcon />}
      />,
      <Dropdown
        toggle={(toggleRef) => <MenuToggle
          ref={toggleRef}
          isDisabled={isDisabled}
          isExpanded={isAvailableKebabOpen}
          onClick={() => onToggle("available")}
          variant="plain"
          id="complex-available-toggle"
          aria-label="Complex actions example available kebab toggle"
          icon={<RhUiEllipsisVerticalFillIcon />}
        />}
        isOpen={isAvailableKebabOpen}
        onOpenChange={(isOpen) => setIsAvailableKebabOpen(isOpen)}
        onSelect={() => setIsAvailableKebabOpen(false)}
        key="availableDropdown"
      >
            <DropdownList>
              <DropdownItem key="available action">Available Action</DropdownItem>
              <DropdownItem key="available link" to="#" onClick={(event) => event.preventDefault()}>
                Available Link
              </DropdownItem>
            </DropdownList>
          </Dropdown>
    ] : [
      <Button
        variant={ButtonVariant.plain}
        onClick={onSort}
        aria-label="Sort Chosen"
        key="chosenSortButton"
        isDisabled={isDisabled}
        icon={<RhMicronsSortDownSmallToLargeIcon />}
      />,
      <Dropdown
        toggle={(toggleRef) => <MenuToggle
          ref={toggleRef}
          isDisabled={isDisabled}
          isExpanded={isChosenKebabOpen}
          onClick={() => onToggle("chosen")}
          variant="plain"
          id="complex-chosen-toggle"
          aria-label="Complex actions example chosen kebab toggle"
          icon={<RhUiEllipsisVerticalFillIcon />}
        />}
        isOpen={isChosenKebabOpen}
        onOpenChange={(isOpen) => setIsChosenKebabOpen(isOpen)}
        onSelect={() => setIsChosenKebabOpen(false)}
        key="chosenDropdown"
      >
            <DropdownList>
              <DropdownItem key="chosen action">Chosen Action</DropdownItem>
              <DropdownItem key="chosen link" to="#" onClick={(event) => event.preventDefault()}>
                Chosen Link
              </DropdownItem>
            </DropdownList>
          </Dropdown>
    ];
  };
  const buildEmptyState = (isAvailable) => <EmptyState
    headingLevel="h4"
    titleText="No results found"
    icon={RhMicronsSearchIcon}
    variant={EmptyStateVariant.sm}
  >
      <EmptyStateBody>No results match the filter criteria. Clear all filters and try again.</EmptyStateBody>
      <EmptyStateFooter>
        <EmptyStateActions>
          <Button variant="link" onClick={() => onFilterChange("", isAvailable)}>
            Clear all filters
          </Button>
        </EmptyStateActions>
      </EmptyStateFooter>
    </EmptyState>;
  return <Fragment>
      <DualListSelector>
        <DualListSelectorPane
    title="Available options"
    status={`${availableOptions.filter((option) => option.selected && option.isVisible).length} of ${availableOptions.filter((option) => option.isVisible).length} options selected`}
    searchInput={buildSearchInput(true)}
    actions={[buildSort(true)]}
    listMinHeight="300px"
    isDisabled={isDisabled}
  >
          {availableFilter !== "" && availableOptions.filter((option) => option.isVisible).length === 0 && buildEmptyState(true)}

          <DualListSelectorList>
            {availableOptions.map(
    (option, index) => option.isVisible ? <DualListSelectorListItem
      key={index}
      isSelected={option.selected}
      id={`complex-available-option-${index}`}
      onOptionSelect={(e) => onOptionSelect(e, index, false)}
      isDisabled={isDisabled}
    >
                  {option.text}
                </DualListSelectorListItem> : null
  )}
          </DualListSelectorList>
        </DualListSelectorPane>
        <DualListSelectorControlsWrapper>
          <DualListSelectorControl
    isDisabled={!availableOptions.some((option) => option.selected) || isDisabled}
    onClick={() => moveSelected(true)}
    aria-label="Add selected"
    icon={<RhMicronsCaretRightIcon />}
  />
          <DualListSelectorControl
    isDisabled={availableOptions.length === 0 || isDisabled}
    onClick={() => moveAll(true)}
    aria-label="Add all"
    icon={<RhMicronsDoubleCaretRightIcon />}
  />
          <DualListSelectorControl
    isDisabled={chosenOptions.length === 0 || isDisabled}
    onClick={() => moveAll(false)}
    aria-label="Remove all"
    icon={<RhMicronsDoubleCaretLeftIcon />}
  />
          <DualListSelectorControl
    onClick={() => moveSelected(false)}
    isDisabled={!chosenOptions.some((option) => option.selected) || isDisabled}
    aria-label="Remove selected"
    icon={<RhMicronsCaretLeftIcon />}
  />
        </DualListSelectorControlsWrapper>
        <DualListSelectorPane
    title="Chosen options"
    status={`${chosenOptions.filter((option) => option.selected && option.isVisible).length} of ${chosenOptions.filter((option) => option.isVisible).length} options selected`}
    searchInput={buildSearchInput(false)}
    actions={[buildSort(false)]}
    listMinHeight="300px"
    isChosen
  >
          {chosenFilter !== "" && chosenOptions.filter((option) => option.isVisible).length === 0 && buildEmptyState(false)}
          {chosenOptions.filter((option) => option.isVisible).length > 0 && <DualListSelectorList>
              {chosenOptions.map(
    (option, index) => option.isVisible ? <DualListSelectorListItem
      key={index}
      isSelected={option.selected}
      id={`composable-complex-chosen-option-${index}`}
      onOptionSelect={(e) => onOptionSelect(e, index, true)}
      isDisabled={isDisabled}
    >
                    {option.text}
                  </DualListSelectorListItem> : null
  )}
            </DualListSelectorList>}
        </DualListSelectorPane>
      </DualListSelector>
      <Checkbox
    key="isDisabled"
    id="isDisabled"
    label="isDisabled"
    aria-label="isDisabled"
    isChecked={isDisabled}
    onChange={() => setIsDisabled(!isDisabled)}
  />
    </Fragment>;
};

export default DualListSelectorComplexOptionsActionsNext;
