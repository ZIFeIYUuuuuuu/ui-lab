import React from "react";
"use client";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { parseDate } from "@internationalized/date";
import { DateRangePicker } from "../../_shared/react-aria-starter/DateRangePicker.jsx";
export default function Example(){return (<I18nProvider {...{ locale: "hi-IN-u-ca-indian" }}>
  <DateRangePicker
  defaultValue={{
    start: parseDate("2025-02-03"),
    end: parseDate("2025-02-14")
  }}
/>
</I18nProvider>);}
