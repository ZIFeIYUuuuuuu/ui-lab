import { FormControl, TextInput } from "@primer/react";
import React from "react";

const Example = () => <form>
    <FormControl>
      <FormControl.Label>First name</FormControl.Label>
      <TextInput autoComplete="given-name" />
    </FormControl>
    <FormControl>
      <FormControl.Label>Last name</FormControl.Label>
      <TextInput autoComplete="family-name" />
    </FormControl>
  </form>;
export default Example;
