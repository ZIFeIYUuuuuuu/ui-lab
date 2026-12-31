import * as React from "react";
import { Calendar } from "@fluentui/react-calendar-compat";
export const CalendarCustomDayCellRef = () => {
  const [selectedDate, setSelectedDate] = React.useState();
  const onSelectDate = React.useCallback((date) => {
    setSelectedDate(date);
  }, []);
  const customDayCellRef = React.useCallback((element, date, classNames) => {
    if (element) {
      element.title = "custom title from customDayCellRef: " + date.toString();
      if (date.getDay() === 0 || date.getDay() === 6) {
        classNames.dayOutsideBounds && element.classList.add(...classNames.dayOutsideBounds.split(" "));
        element.children[0].disabled = true;
      }
    }
  }, []);
  return <>
      <div>Selected date: {selectedDate?.toDateString() || "Not set"}</div>
      <Calendar
    highlightSelectedMonth
    showGoToToday
    calendarDayProps={{ customDayCellRef }}
    onSelectDate={onSelectDate}
    value={selectedDate}
  />
    </>;
};

export default CalendarCustomDayCellRef;
