import classes from "./Tooltip.features.stories.module.css";
import { Tooltip, IconButton } from "@primer/react";
import { HeartIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div className={classes.PaddedContainer}>
    <Tooltip text="Tooltip is delayed by 1200ms" delay="long">
      <IconButton icon={HeartIcon} variant="invisible" aria-label="Favorite" />
    </Tooltip>
  </div>;
export default Example;
