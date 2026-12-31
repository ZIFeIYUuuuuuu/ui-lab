import { FormControl, Radio } from "@primer/react";
import React from "react";

const Example = () => {
  return <form>
      <FormControl>
        <Radio value="default" name="default-radio-name" />
        <FormControl.Label>Default label</FormControl.Label>
        <FormControl.Caption>This is a caption</FormControl.Caption>
      </FormControl>
    </form>;
};
export default Example;
