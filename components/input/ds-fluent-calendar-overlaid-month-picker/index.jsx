import * as React from "react";
import { Calendar } from "@fluentui/react-calendar-compat";
export const CalendarOverlaidMonth = () => {
  const [selectedDate, setSelectedDate] = React.useState();
  const onSelectDate = React.useCallback((date) => {
    setSelectedDate(date);
  }, []);
  return <>
      <div>Selected date: {selectedDate?.toDateString() || "Not set"}</div>

      <Calendar
    showMonthPickerAsOverlay
    highlightSelectedMonth
    showGoToToday={false}
    onSelectDate={onSelectDate}
    value={selectedDate}
  />
    </>;
};

export default CalendarOverlaidMonth;
