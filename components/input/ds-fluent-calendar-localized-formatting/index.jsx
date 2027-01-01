import React from "react";
import { Calendar, createCalendarDateTimeFormatter } from "@fluentui/react-calendar-preview";
const formatters = {
  dateTime: createCalendarDateTimeFormatter("de-DE"),
  previousMonthLabel: (data) => `Vorheriger Monat ${data.formattedDate}`,
  nextMonthLabel: (data) => `Folgender Monat ${data.formattedDate}`,
  previousYearLabel: (data) => `Vorheriges Jahr ${data.formattedDate}`,
  nextYearLabel: (data) => `Folgendes Jahr ${data.formattedDate}`,
  previousYearRangeLabel: (data) => `Vorherige Jahre ${data.formattedRange}`,
  nextYearRangeLabel: (data) => `Weitere Jahre ${data.formattedRange}`,
  monthPickerHeaderLabel: (data) => `${data.formattedDate}, Jahr wechseln`,
  yearPickerHeaderLabel: (data) => `${data.formattedDate}, Monat wechseln`,
  yearRangePickerHeaderLabel: (data) => `${data.formattedRange}, Jahr wechseln`,
  weekNumberLabel: (data) => `Kalenderwoche ${data.weekNumber}`,
  selectedDateLabel: (data) => `Auswahl: ${data.formattedDate}`,
  todayDateLabel: (data) => `Heute: ${data.formattedDate}`,
  dayMarkedLabel: (data) => `${data.formattedDate}, markiert`
};
export const CalendarLocalizedFormatting = () => <Calendar
  lang="de"
  formatters={formatters}
  firstDayOfWeek="monday"
  firstWeekOfYear="firstFourDayWeek"
  goToTodayButton={{ children: "Heute" }}
  showWeekNumbers
/>;

export default CalendarLocalizedFormatting;
