import * as React from "react";
import { Calendar } from "@fluentui/react-calendar-compat";
export const CalendarSixWeeks = () => {
  const [selectedDate, setSelectedDate] = React.useState();
  const onSelectDate = React.useCallback((date) => {
    setSelectedDate(date);
  }, []);
  return <>
      <div>Selected date: {selectedDate?.toDateString() || "Not set"}</div>

      <Calendar showSixWeeksByDefault showGoToToday onSelectDate={onSelectDate} value={selectedDate} />
    </>;
};

export default CalendarSixWeeks;
