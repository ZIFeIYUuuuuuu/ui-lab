import { FormControl, TextInput } from "@primer/react";
import React from "react";

const Example = () => <form>
    <FormControl required>
      <FormControl.Label>Default label</FormControl.Label>
      <TextInput size="large" />
    </FormControl>
  </form>;
export default Example;
