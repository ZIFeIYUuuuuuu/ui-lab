import { FormControl, TextInput } from "@primer/react";
import React from "react";

const Example = () => <form>
    <FormControl>
      <FormControl.Label>Default label</FormControl.Label>
      <FormControl.Caption>This is a caption</FormControl.Caption>
      <TextInput />
    </FormControl>
  </form>;
export default Example;
