import * as React from "react";
import { Calendar, DateRangeType, DayOfWeek } from "@fluentui/react-calendar-compat";
const workWeekDays = [DayOfWeek.Tuesday, DayOfWeek.Saturday, DayOfWeek.Wednesday, DayOfWeek.Friday];
export const CalendarNonContiguousWorkWeekDays = () => {
  const [selectedDateRange, setSelectedDateRange] = React.useState();
  const [selectedDate, setSelectedDate] = React.useState();
  const onSelectDate = React.useCallback((date, selectedDateRangeArray) => {
    setSelectedDate(date);
    setSelectedDateRange(selectedDateRangeArray);
  }, []);
  let dateRangeString = "Not set";
  if (selectedDateRange) {
    const rangeStart = selectedDateRange[0];
    const rangeEnd = selectedDateRange[selectedDateRange.length - 1];
    dateRangeString = rangeStart.toDateString() + "-" + rangeEnd.toDateString();
  }
  return <>
      <div>Selected date: {selectedDate?.toDateString() || "Not set"}</div>
      <div>Selected range: {dateRangeString}</div>

      <Calendar
    dateRangeType={DateRangeType.WorkWeek}
    workWeekDays={workWeekDays}
    firstDayOfWeek={DayOfWeek.Monday}
    highlightSelectedMonth
    showGoToToday
    onSelectDate={onSelectDate}
    value={selectedDate}
  />
    </>;
};

export default CalendarNonContiguousWorkWeekDays;
