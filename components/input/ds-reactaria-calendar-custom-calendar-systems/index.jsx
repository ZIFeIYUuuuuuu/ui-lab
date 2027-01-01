import React from "react";
"use client";
import { CalendarDate, startOfWeek, GregorianCalendar } from "@internationalized/date";
import { Calendar } from "../../_shared/react-aria-starter/Calendar.jsx";
export default function Example() {
  return <Calendar
    firstDayOfWeek="sun"
    createCalendar={() => new Custom454()}
  />;
}
class Custom454 extends GregorianCalendar {
  constructor() {
    super(...arguments);
    // The anchor date, in Gregorian calendar.
    // The anchor date is a date that occurs in the first week of the first month of every fiscal year.
    this.anchorDate = new CalendarDate(2001, 2, 4);
  }
  getYear(year) {
    let anchor = this.anchorDate.set({ year });
    let startOfYear = startOfWeek(anchor, "en", "sun");
    let isBigYear = !startOfYear.add({ weeks: 53 }).compare(anchor.add({ years: 1 }));
    let weekPattern = [4, 5, 4, 4, 5, 4, 4, 5, 4, 4, 5, isBigYear ? 5 : 4];
    return [startOfYear, weekPattern];
  }
  getDaysInMonth(date) {
    let [, weekPattern] = this.getYear(date.year);
    return weekPattern[date.month - 1] * 7;
  }
  fromJulianDay(jd) {
    let gregorian = super.fromJulianDay(jd);
    let year = gregorian.year;
    let [monthStart, weekPattern] = this.getYear(year);
    if (gregorian.compare(monthStart) < 0) {
      year--;
      [monthStart, weekPattern] = this.getYear(year);
    }
    for (let month = 1; month <= 12; month++) {
      let weeks = weekPattern[month - 1];
      let nextMonth = monthStart.add({ weeks });
      if (nextMonth.compare(gregorian) > 0) {
        let days = gregorian.compare(monthStart);
        return new CalendarDate(this, year, month, days + 1);
      }
      monthStart = nextMonth;
    }
    throw new Error("date not found");
  }
  toJulianDay(date) {
    let [monthStart, weekPattern] = this.getYear(date.year);
    for (let month = 1; month < date.month; month++) {
      monthStart = monthStart.add({ weeks: weekPattern[month - 1] });
    }
    let gregorian = monthStart.add({ days: date.day - 1 });
    return super.toJulianDay(gregorian);
  }
  getFormattableMonth(date) {
    let anchorMonth = this.anchorDate.month - 1;
    let dateMonth = date.month - 1;
    let month = (anchorMonth + dateMonth) % 12 + 1;
    let year = anchorMonth + dateMonth >= 12 ? date.year + 1 : date.year;
    return new CalendarDate(year, month, 1);
  }
  isEqual(other) {
    return other instanceof Custom454 && other.anchorDate.compare(this.anchorDate) === 0;
  }
}
