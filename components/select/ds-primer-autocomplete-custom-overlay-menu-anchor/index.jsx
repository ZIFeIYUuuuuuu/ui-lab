import React, { useRef } from "react";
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
  const menuAnchorRef = useRef(null);
  return <form className={classes.FormPadding}>
      <FormControl>
        <FormControl.Label htmlFor="autocompleteInput" id="autocompleteLabel">
          Default label
        </FormControl.Label>
        <div ref={menuAnchorRef} className={classes.AnchorContainer}>
          <Autocomplete>
            <Autocomplete.Input
    id="autocompleteInput"
    aria-describedby="autocompleteCaption"
    className={classes.AnchorInput}
  />
            <Autocomplete.Overlay menuAnchorRef={menuAnchorRef}>
              <Autocomplete.Menu items={items} selectedItemIds={[]} aria-labelledby="autocompleteLabel" />
            </Autocomplete.Overlay>
          </Autocomplete>
        </div>
        <FormControl.Caption id="autocompleteCaption">
          The overlay menu position is anchored to the div with the black border instead of to the text input
        </FormControl.Caption>
      </FormControl>
    </form>;
};
export default Example;
