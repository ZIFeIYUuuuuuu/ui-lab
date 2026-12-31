import React, { useState } from "react";
import classes from "./Autocomplete.features.stories.module.css";
import { FormControl, Autocomplete } from "@primer/react";

const items = [
  { text: "css", id: "0" },
  { text: "css-in-js", id: "1" },
  { text: "styled-system", id: "2" },
  { text: "javascript", id: "3" },
  { text: "typescript", id: "4" },
  { text: "react", id: "5" },
  { text: "design-systems", id: "6" }
];

const Example = () => {
  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const isItemSelected = (itemId) => selectedItemIds.includes(itemId);
  const onSelectedChange = (newlySelectedItems) => {
    if (!Array.isArray(newlySelectedItems)) {
      return;
    }
    setSelectedItemIds(newlySelectedItems.map((item) => item.id));
  };
  const customSortFn = (itemIdA, itemIdB) => isItemSelected(itemIdA) === isItemSelected(itemIdB) ? 0 : isItemSelected(itemIdA) ? 1 : -1;
  return <form className={classes.FormPadding}>
      <FormControl>
        <FormControl.Label id="autocompleteLabel">Default label</FormControl.Label>
        <Autocomplete>
          <Autocomplete.Input />
          <Autocomplete.Overlay>
            <Autocomplete.Menu
    items={items}
    selectedItemIds={selectedItemIds}
    onSelectedChange={onSelectedChange}
    sortOnCloseFn={customSortFn}
    aria-labelledby="autocompleteLabel"
  />
          </Autocomplete.Overlay>
        </Autocomplete>
        <FormControl.Caption>When the dropdown closes, selected items are sorted to the end</FormControl.Caption>
      </FormControl>
    </form>;
};
export default Example;
