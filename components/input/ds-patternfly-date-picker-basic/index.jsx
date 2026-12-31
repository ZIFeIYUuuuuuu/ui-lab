import React from "react";
import { DatePicker } from "@patternfly/react-core/dist/esm/components/DatePicker/DatePicker.js";
export const DatePickerBasic = () => <DatePicker
  onBlur={(_event, str, date) => console.log("onBlur", str, date)}
  onChange={(_event, str, date) => console.log("onChange", str, date)}
/>;

export default DatePickerBasic;
