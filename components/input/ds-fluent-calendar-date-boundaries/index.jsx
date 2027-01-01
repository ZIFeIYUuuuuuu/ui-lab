import * as React from "react";
import { addMonths, addYears, addDays, Calendar } from "@fluentui/react-calendar-compat";
export const CalendarDateBoundaries = () => {
  const today = /* @__PURE__ */ new Date();
  const minDate = addMonths(today, -1);
  const maxDate = addYears(today, 1);
  const restrictedDates = [addDays(today, -2), addDays(today, -8), addDays(today, 2), addDays(today, 8)];
  const [selectedDate, setSelectedDate] = React.useState();
  const onSelectDate = React.useCallback((date) => {
    setSelectedDate(date);
  }, []);
  return <>
      <div>Selected date: {selectedDate?.toDateString() || "Not set"}</div>
      <div>
        Date boundary: {minDate.toDateString()}-{maxDate.toDateString()}
      </div>
      <div>Disabled dates: {restrictedDates.map((d) => d.toDateString()).join(", ")}</div>
      <Calendar
    highlightSelectedMonth
    showGoToToday={false}
    minDate={minDate}
    maxDate={maxDate}
    restrictedDates={restrictedDates}
    onSelectDate={onSelectDate}
    value={selectedDate}
  />
    </>;
};

export default CalendarDateBoundaries;
