import React from "react";
import { TimePicker } from "@patternfly/react-core/dist/esm/components/TimePicker/TimePicker.js";
export const TimePickerBasic12Hour = () => {
  const onChange = (_event, time, hour, minute, seconds, isValid) => {
    console.log("time", time);
    console.log("hour", hour);
    console.log("minute", minute);
    console.log("seconds", seconds);
    console.log("isValid", isValid);
  };
  return <TimePicker time="3:35 AM" onChange={onChange} />;
};

export default TimePickerBasic12Hour;
