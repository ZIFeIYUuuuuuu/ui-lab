import classes from "./Tooltip.features.stories.module.css";
import { Tooltip, IconButton } from "@primer/react";
import { SearchIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div className={classes.PaddedContainer}>
    <Tooltip text="Supplementary text for icon button" direction="e">
      <IconButton icon={SearchIcon} aria-label="Search" />
    </Tooltip>
  </div>;
export default Example;
