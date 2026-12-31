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
  const [filterVal, setFilterVal] = useState("");
  const handleChange = (e) => {
    setFilterVal(e.currentTarget.value);
  };
  const customFilterFn = (item) => item.text.includes(filterVal);
  return <form className={classes.FormPadding}>
      <FormControl>
        <FormControl.Label id="autocompleteLabel">Default label</FormControl.Label>
        <Autocomplete>
          <Autocomplete.Input onChange={handleChange} />
          <Autocomplete.Overlay>
            <Autocomplete.Menu
    items={items}
    selectedItemIds={[]}
    filterFn={customFilterFn}
    aria-labelledby="autocompleteLabel"
  />
          </Autocomplete.Overlay>
        </Autocomplete>
        <FormControl.Caption>
          Items in dropdown are filtered if their text has no part that matches the input value
        </FormControl.Caption>
      </FormControl>
    </form>;
};
export default Example;
