import React, { useState } from "react";
import classes from "./Tooltip.features.stories.module.css";
import { Tooltip, Button } from "@primer/react";

const Example = () => {
  const [showTooltip, setShowTooltip] = useState(true);
  return <div className={classes.PaddedContainer}>
      <Tooltip text={showTooltip ? "Press to turn this tooltip off" : ""}>
        <Button onClick={() => setShowTooltip(!showTooltip)}>Toggle tooltip</Button>
      </Tooltip>
    </div>;
};
export default Example;
