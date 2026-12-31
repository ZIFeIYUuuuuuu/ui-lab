import { Stack, FormControl, Textarea } from "@primer/react";
import React from "react";

const Example = () => <Stack as="form">
    <FormControl>
      <FormControl.Label>Resize in either direction (default)</FormControl.Label>
      <Textarea resize="both" />
    </FormControl>
    <FormControl>
      <FormControl.Label>No resize</FormControl.Label>
      <Textarea resize="none" />
    </FormControl>
    <FormControl>
      <FormControl.Label>Horizontal resize</FormControl.Label>
      <Textarea resize="horizontal" />
    </FormControl>
    <FormControl>
      <FormControl.Label>Vertical resize</FormControl.Label>
      <Textarea resize="vertical" />
    </FormControl>
  </Stack>;
export default Example;
