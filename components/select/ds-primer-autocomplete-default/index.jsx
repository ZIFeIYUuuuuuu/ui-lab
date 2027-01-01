import classes from "./Autocomplete.stories.module.css";
import { FormControl, Autocomplete } from "@primer/react";
import React from "react";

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
  return <form className={classes.DefaultForm} onSubmit={(event) => event.preventDefault()}>
      <FormControl>
        <FormControl.Label id="autocompleteLabel-default">Label</FormControl.Label>
        <Autocomplete>
          <Autocomplete.Input />
          <Autocomplete.Overlay>
            <Autocomplete.Menu selectedItemIds={[]} aria-labelledby="autocompleteLabel-default" items={items} />
          </Autocomplete.Overlay>
        </Autocomplete>
      </FormControl>
    </form>;
};
export default Example;
