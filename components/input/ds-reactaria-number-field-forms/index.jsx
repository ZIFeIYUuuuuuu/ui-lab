import React from "react";
"use client";
import { NumberField } from "../../_shared/react-aria-starter/NumberField.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
export default function Example(){return (<Form>
  <NumberField label="Width" name="width" isRequired />
  <Button type="submit">Submit</Button>
</Form>);}
