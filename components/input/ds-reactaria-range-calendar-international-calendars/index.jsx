import React from "react";
"use client";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { parseDate } from "@internationalized/date";
import { RangeCalendar } from "../../_shared/react-aria-starter/RangeCalendar.jsx";
export default function Example(){return (<I18nProvider {...{ locale: "hi-IN-u-ca-indian" }}>
  <RangeCalendar
  defaultValue={{
    start: parseDate("2025-02-03"),
    end: parseDate("2025-02-12")
  }}
/>
</I18nProvider>);}
