import React from "react";
"use client";
import { Checkbox } from "../../_shared/react-aria-starter/Checkbox.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
;
export default function Example(){return (<Form>
  <Checkbox
  name="terms"
  value="agree"
  isRequired
  description="By clicking this checkbox, you agree to the terms and conditions."
>

    Accept terms and conditions
  </Checkbox>
  <Button type="submit" style={{ marginTop: 8 }}>Submit</Button>
</Form>);}
