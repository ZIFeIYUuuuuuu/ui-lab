import React from "react";
"use client";
import { Time } from "@internationalized/date";
import { TimeField } from "../../_shared/react-aria-starter/TimeField.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
;
export default function Example(){return (<Form>
  <TimeField
  label="Appointment time"
  name="time"
  isRequired
  minValue={new Time(9)}
  maxValue={new Time(17)}
  validate={(time) => time?.minute % 15 !== 0 ? "Appointments start every 15 minutes." : null}
/>
  <Button type="submit">Submit</Button>
</Form>);}
