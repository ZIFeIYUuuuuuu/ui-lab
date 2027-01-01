import React from "react";
import { CompoundButton } from "@fluentui/react-button";
import { CalendarMonthRegular } from "@fluentui/react-icons/svg/calendar-month";
export const Default = (props) => <CompoundButton icon={<CalendarMonthRegular />} secondaryContent="Secondary content" {...props}>
    Example
  </CompoundButton>;

export default Default;
