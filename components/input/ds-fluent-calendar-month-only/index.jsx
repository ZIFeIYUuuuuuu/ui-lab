import * as React from "react";
import { Calendar, DateRangeType } from "@fluentui/react-calendar-compat";
export const CalendarMonthOnly = () => {
  const [selectedDateRange, setSelectedDateRange] = React.useState();
  const [selectedDate, setSelectedDate] = React.useState(() => new Date());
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
    dateRangeType={DateRangeType.Month}
    showGoToToday
    highlightSelectedMonth
    isDayPickerVisible={false}
    onSelectDate={onSelectDate}
    value={selectedDate}
  />
    </>;
};

export default CalendarMonthOnly;
