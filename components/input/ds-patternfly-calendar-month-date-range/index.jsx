import React from "react";
import { CalendarMonth } from "@patternfly/react-core/dist/esm/components/CalendarMonth/CalendarMonth.js";
import { Title } from "@patternfly/react-core/dist/esm/components/Title/Title.js";
export const CalendarMonthDateRange = () => {
  const startDate = new Date(2020, 10, 11);
  const endDate = new Date(2020, 10, 24);
  const disablePreStartDates = (date) => date >= startDate;
  const inlineProps = {
    component: "article",
    title: <Title id="display-range" headingLevel="h4">
        Calendar month displaying a range
      </Title>,
    ariaLabelledby: "display-range"
  };
  return <CalendarMonth
    validators={[disablePreStartDates]}
    date={endDate}
    rangeStart={startDate}
    inlineProps={inlineProps}
  />;
};

export default CalendarMonthDateRange;
