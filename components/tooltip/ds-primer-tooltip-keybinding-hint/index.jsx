import classes from "./Tooltip.features.stories.module.css";
import { Tooltip, Link } from "@primer/react";
import { InfoIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <div className={classes.KeybindingHintContainer}>
    <Tooltip text="Learn more" keybindingHint="Shift+?" type="label">
      <Link href="#">
        <InfoIcon />
      </Link>
    </Tooltip>
  </div>;
export default Example;
