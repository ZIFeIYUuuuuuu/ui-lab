import React from "react";
"use client";
import { today, getLocalTimeZone } from "@internationalized/date";
import { DateField } from "../../_shared/react-aria-starter/DateField.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
;
export default function Example(){return (<Form>
  <DateField
  label="Appointment date"
  name="date"
  isRequired
  minValue={today(getLocalTimeZone())}
/>
  <Button type="submit">Submit</Button>
</Form>);}
