import React from "react";
"use client";
import { TextField } from "../../_shared/react-aria-starter/TextField.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
;
function Example(props) {
  return <Form>
      <TextField
    {...props}
    label="Email"
    placeholder="Enter your email"
    name="email"
    {...{ isRequired: true, type: "email" }}
  />
      <Button type="submit">Submit</Button>
    </Form>;
}

export default Example;
