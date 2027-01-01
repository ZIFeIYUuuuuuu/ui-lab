import classes from "./Tooltip.features.stories.module.css";
import { Tooltip, Button, VisuallyHidden } from "@primer/react";
import React from "react";

const Example = () => <div className={classes.PaddedContainer}>
    <Tooltip text="Supplementary text" direction="n">
      <Button aria-describedby="external-description">Save</Button>
    </Tooltip>
    <VisuallyHidden id="external-description">External description</VisuallyHidden>
  </div>;
export default Example;
