import { Stack, Spinner, AriaStatus } from "@primer/react";
import classes from "./Spinner.features.stories.module.css";
import React from "react";

const Example = () => <Stack direction="horizontal" className={classes.SuppressScreenReaderText}>
    <Spinner size="small" srText={null} />
    <AriaStatus>Loading...</AriaStatus>
  </Stack>;
export default Example;
