import React, { useState } from "react";
import { FormControl, TextInput } from "@primer/react";

const Example = () => {
  const [value, setValue] = useState("");
  return <form>
      <FormControl>
        <FormControl.Label>Username</FormControl.Label>
        <TextInput value={value} onChange={(e) => setValue(e.target.value)} characterLimit={20} />
      </FormControl>
    </form>;
};
export default Example;
