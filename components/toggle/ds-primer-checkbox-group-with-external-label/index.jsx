import classes from "./CheckboxGroup.features.stories.module.css";
import { CheckboxGroup, FormControl, Checkbox } from "@primer/react";
import React from "react";

const Example = () => <>
    <div id="choiceHeading" className={classes.ExternalLabel}>
      External label
    </div>
    <CheckboxGroup aria-labelledby="choiceHeading">
      <FormControl>
        <Checkbox />
        <FormControl.Label>Choice one</FormControl.Label>
      </FormControl>
      <FormControl>
        <Checkbox />
        <FormControl.Label>Choice two</FormControl.Label>
      </FormControl>
      <FormControl>
        <Checkbox />
        <FormControl.Label>Choice three</FormControl.Label>
      </FormControl>
    </CheckboxGroup>
  </>;
export default Example;
