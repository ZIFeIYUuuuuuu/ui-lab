import React from "react";
"use client";
import { Calendar } from "../../_shared/react-aria-starter/Calendar.jsx";
function Example(props) {
  return <Calendar
    {...props}
    aria-label="Appointment date"
    {...{ visibleDuration: { months: 2 } }}
  />;
}

export default Example;
