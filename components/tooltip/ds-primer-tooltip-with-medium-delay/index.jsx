import classes from "./Tooltip.features.stories.module.css";
import { Tooltip, Button } from "@primer/react";
import React from "react";

const Example = () => <div className={classes.PaddedContainer}>
    <Tooltip text="Tooltip is delayed by 400ms" delay="medium">
      <Button>With delay</Button>
    </Tooltip>
  </div>;
export default Example;
