import { Text, ToggleSwitch } from "@primer/react";
import classes from "./ToggleSwitch.stories.module.css";
import React from "react";

const Example = () => <>
    <Text id="toggle" className={classes.TextMediumBold}>
      Toggle label
    </Text>
    <ToggleSwitch aria-labelledby="toggle" />
  </>;
export default Example;
