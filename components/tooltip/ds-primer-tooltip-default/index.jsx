import classes from "./Tooltip.stories.module.css";
import { Tooltip, Button } from "@primer/react";
import React from "react";

const Example = () => <div className={classes.PaddedContainer}>
    <Tooltip text="This change can't be undone.">
      <Button>Delete</Button>
    </Tooltip>
  </div>;
export default Example;
