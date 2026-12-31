import React from "react";
"use client";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
import { TextField } from "../../_shared/react-aria-starter/TextField.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
export default function Example(){return (<Form>
  <TextField
  label="Username"
  placeholder="Choose a username"
  isRequired
  validate={(value) => value === "admin" ? "Nice try." : null}
  name="username"
  defaultValue="admin"
/>
  <Button type="submit">Submit</Button>
</Form>);}
