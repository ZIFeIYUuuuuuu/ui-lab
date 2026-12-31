import { FormControl, Textarea } from "@primer/react";
import React from "react";

const Example = () => <form>
    <FormControl>
      <FormControl.Label>Automatically growing textarea</FormControl.Label>
      <Textarea autoSize />
    </FormControl>
  </form>;
export default Example;
