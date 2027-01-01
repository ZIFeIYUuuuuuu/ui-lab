import React from "react";
"use client";
import { TextField, Label, Input, Text } from "react-aria-components/TextField";
export default function Example(){return (<TextField type="password">

  <Label>Password</Label>

  <Input className="react-aria-Input inset" placeholder="Choose a password" />

  <Text slot="description" className="field-description">
    Password must be at least 8 characters.
  </Text>

</TextField>);}
