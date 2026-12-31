import React from "react";
import { DatePicker } from "@patternfly/react-core/dist/esm/components/DatePicker/DatePicker.js";
import { Weekday } from "@patternfly/react-core/dist/esm/components/CalendarMonth/CalendarMonth.js";
export const DatePickerFrench = () => {
  const minDate = new Date(2020, 2, 16);
  const maxDate = new Date(2020, 2, 20);
  const rangeValidator = (date) => {
    if (date < minDate) {
      return "Cette date est ant\xE9rieure \xE0 la premi\xE8re date valide.";
    } else if (date > maxDate) {
      return "Cette date est post\xE9rieure \xE0 la derni\xE8re date valide.";
    }
    return "";
  };
  return <DatePicker
    value="2020-03-17"
    validators={[rangeValidator]}
    placeholder="aaaa-mm-jj"
    invalidFormatText="Cette date est invalide."
    locale="fr"
    weekStart={Weekday.Monday}
  />;
};

export default DatePickerFrench;
