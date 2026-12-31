import classes from "./Tooltip.features.stories.module.css";
import { Tooltip, Button } from "@primer/react";
import React from "react";

const Example = () => <div className={classes.PaddedContainer}>
    <Tooltip text="Tooltip is still centered">
      <Button className={classes.MarginLeftButton}>Button has 16px margin Left</Button>
    </Tooltip>
  </div>;
export default Example;
