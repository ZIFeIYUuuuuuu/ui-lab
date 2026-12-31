import { FormControl, Checkbox } from "@primer/react";
import React from "react";

const Example = () => <form>
    <FormControl>
      <Checkbox value="default" />
      <FormControl.Label>Default label</FormControl.Label>
    </FormControl>
  </form>;
export default Example;
