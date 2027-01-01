import { FormControl, TextInput } from "@primer/react";
import React from "react";

const Example = () => <FormControl required>
    <FormControl.Label requiredIndicator>Example label</FormControl.Label>
    <TextInput defaultValue="Input value" />
    <FormControl.Validation variant="success">Example success validation message</FormControl.Validation>
  </FormControl>;
export default Example;
