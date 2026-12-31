import { FormControl, Textarea } from "@primer/react";
import React from "react";

const Example = () => <form>
    <FormControl>
      <FormControl.Label>Default label</FormControl.Label>
      <FormControl.Caption>This is a caption</FormControl.Caption>
      <Textarea />
    </FormControl>
  </form>;
export default Example;
