import { FormControl, Checkbox } from "@primer/react";
import React from "react";

const Example = () => {
  return <form>
      <FormControl>
        <Checkbox value="default" />
        <FormControl.Label>Default label</FormControl.Label>
        <FormControl.Caption>This is a caption</FormControl.Caption>
      </FormControl>
    </form>;
};
export default Example;
