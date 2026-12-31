import React from "react";
"use client";
import { RangeCalendar } from "../../_shared/react-aria-starter/RangeCalendar.jsx";
import { Button } from "../../_shared/react-aria-starter/Button.jsx";
import { CalendarDate, today, getLocalTimeZone } from "@internationalized/date";
import { useState } from "react";
function Example() {
  let defaultDate = new CalendarDate(2021, 7, 1);
  let [focusedDate, setFocusedDate] = useState(defaultDate);
  return <div>
      <Button
    style={{ marginBottom: 20 }}
    onPress={() => setFocusedDate(today(getLocalTimeZone()))}
  >
        Today
      </Button>
      <RangeCalendar
    focusedValue={focusedDate}
    onFocusChange={setFocusedDate}
  />
    </div>;
}

export default Example;
