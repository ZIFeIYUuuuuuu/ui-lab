import React from "react";
"use client";
import { TextField, Label, Input, FieldError } from "react-aria-components/TextField";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
export default function Example(){return (<Form>

  <TextField name="email" type="email" isRequired>

    <Label>Email</Label>
    <Input className="react-aria-Input inset" placeholder="Enter your email" />

    <FieldError />

  </TextField>
  <Button type="submit">Submit</Button>
</Form>);}
