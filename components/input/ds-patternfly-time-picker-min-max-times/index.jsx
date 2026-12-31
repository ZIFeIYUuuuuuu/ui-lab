import React from "react";
import { TimePicker } from "@patternfly/react-core/dist/esm/components/TimePicker/TimePicker.js";
export const TimePickerMinMaxTimes = () => <TimePicker is24Hour minTime="9:30" maxTime="17:15" placeholder="14:00" />;

export default TimePickerMinMaxTimes;
