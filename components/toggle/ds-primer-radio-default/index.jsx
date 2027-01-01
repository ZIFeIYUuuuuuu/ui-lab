import { FormControl, Radio } from "@primer/react";
import React from "react";

const Example = () => <form>
    <FormControl>
      <Radio name="default-radio-name" value="default" />
      <FormControl.Label>Label</FormControl.Label>
    </FormControl>
  </form>;
export default Example;
