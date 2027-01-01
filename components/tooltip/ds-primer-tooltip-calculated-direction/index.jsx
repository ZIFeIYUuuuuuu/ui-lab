import classes from "./Tooltip.features.stories.module.css";
import { Tooltip, Button } from "@primer/react";
import React from "react";

const Example = () => <div className={classes.AllDirectionsRow}>
    <Tooltip direction="w" text="But appears in the east direction due to not having enough space in the west">
      <Button>West</Button>
    </Tooltip>

    <Tooltip text="The direction here is north by default but there is not enough space in the north therefore the tooltip appears in the south">
      <Button>North</Button>
    </Tooltip>
  </div>;
export default Example;
