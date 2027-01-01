import React, { useState } from "react";
import { Stack, FormControl, Autocomplete } from "@primer/react";
import classes from "./Autocomplete.features.stories.module.css";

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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const onOpenChange = (isOpen) => {
    setIsMenuOpen(isOpen);
  };
  return <Stack as="form" padding="normal">
      <div className={classes.InputWithStateLabel}>
        <div>
          <FormControl>
            <FormControl.Label id="autocompleteLabel">Default label</FormControl.Label>
            <Autocomplete>
              <Autocomplete.Input />
              <Autocomplete.Overlay>
                <Autocomplete.Menu
    items={items}
    selectedItemIds={[]}
    onOpenChange={onOpenChange}
    aria-labelledby="autocompleteLabel"
  />
              </Autocomplete.Overlay>
            </Autocomplete>
          </FormControl>
        </div>

        <div className={classes.StateLabelInline}>
          The menu is <strong>{isMenuOpen ? "open" : "closed"}</strong>
        </div>
      </div>
    </Stack>;
};
export default Example;
