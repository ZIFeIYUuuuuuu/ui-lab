import classes from "./RadioGroup.features.stories.module.css";
import { RadioGroup, FormControl, Radio } from "@primer/react";
import React from "react";

const Example = () => <>
    <div id="choiceHeading" className={classes.ExternalLabel}>
      External label
    </div>
    <RadioGroup aria-labelledby="choiceHeading" name="defaultRadioGroup">
      <FormControl>
        <Radio value="one" />
        <FormControl.Label>Choice one</FormControl.Label>
      </FormControl>
      <FormControl>
        <Radio value="two" />
        <FormControl.Label>Choice two</FormControl.Label>
      </FormControl>
      <FormControl>
        <Radio value="three" />
        <FormControl.Label>Choice three</FormControl.Label>
      </FormControl>
    </RadioGroup>
  </>;
export default Example;
