import React from "react";
"use client";
import { isWeekend, today, getLocalTimeZone } from "@internationalized/date";
import { useLocale } from "react-aria-components/I18nProvider";
import { DatePicker } from "../../_shared/react-aria-starter/DatePicker.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { Form } from "../../_shared/react-aria-starter/Form.jsx";
function Example() {
  let { locale } = useLocale();
  let now = today(getLocalTimeZone());
  let disabledRanges = [
    [now, now.add({ days: 5 })],
    [now.add({ days: 14 }), now.add({ days: 16 })],
    [now.add({ days: 23 }), now.add({ days: 24 })]
  ];
  return <Form>
      <DatePicker
    label="Appointment date"
    name="date"
    isRequired
    minValue={today(getLocalTimeZone())}
    isDateUnavailable={(date) => isWeekend(date, locale) || disabledRanges.some(
      (interval) => date.compare(interval[0]) >= 0 && date.compare(interval[1]) <= 0
    )}
  />
      <Button type="submit">Submit</Button>
    </Form>;
}

export default Example;
