import React, { useState } from "react";
import { FormControl, Textarea } from "@primer/react";

const Example = () => {
  const [value, setValue] = useState("");
  return <form>
      <FormControl>
        <FormControl.Label>Bio</FormControl.Label>
        <Textarea value={value} onChange={(e) => setValue(e.target.value)} characterLimit={100} />
      </FormControl>
    </form>;
};
export default Example;
