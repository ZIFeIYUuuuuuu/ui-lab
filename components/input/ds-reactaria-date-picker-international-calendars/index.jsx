import React from "react";
"use client";
import { I18nProvider } from "react-aria-components/I18nProvider";
import { parseZonedDateTime } from "@internationalized/date";
import { DatePicker } from "../../_shared/react-aria-starter/DatePicker.jsx";
export default function Example(){return (<I18nProvider {...{ locale: "hi-IN-u-ca-indian" }}>
  <DatePicker defaultValue={parseZonedDateTime("2025-02-03T08:45:00[America/Los_Angeles]")} />
</I18nProvider>);}
