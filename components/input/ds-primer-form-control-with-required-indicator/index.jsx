import { FormControl, TextInput } from "@primer/react";
import React from "react";

const Example = () => <FormControl required>
    <FormControl.Label requiredIndicator>Example label</FormControl.Label>
    <TextInput />
  </FormControl>;
export default Example;
