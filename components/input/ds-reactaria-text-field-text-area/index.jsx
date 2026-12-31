import React from "react";
"use client";
import { TextField, Label, TextArea } from "react-aria-components/TextField";
export default function Example(){return (<TextField>
  <Label>Comment</Label>
  <TextArea
  className="react-aria-TextArea inset"
  placeholder="Enter a comment"
/>
</TextField>);}
