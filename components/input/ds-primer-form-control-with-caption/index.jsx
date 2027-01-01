import { FormControl, TextInput } from "@primer/react";
import React from "react";

const Example = () => <FormControl>
    <FormControl.Label>Example label</FormControl.Label>
    <TextInput />
    <FormControl.Caption>Example caption</FormControl.Caption>
  </FormControl>;
export default Example;
