import { FormControl, Checkbox } from "@primer/react";
import React from "react";

const Example = () => <FormControl required={true}>
    <FormControl.Label>Form Input Label</FormControl.Label>
    <FormControl.Caption>This is a caption</FormControl.Caption>
    <Checkbox />
  </FormControl>;
export default Example;
