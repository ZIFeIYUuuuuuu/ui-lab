import React from "react";
import { Fragment, useRef } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { DatePicker } from "@patternfly/react-core/dist/esm/components/DatePicker/DatePicker.js";
export const DatePickerControlledCalendar = () => {
  const dateRef = useRef(null);
  const onClick = () => {
    if (dateRef.current) {
      dateRef.current.toggleCalendar();
    }
  };
  return <Fragment>
      <DatePicker ref={dateRef} />
      <br />
      <br />
      <Button onClick={onClick}>Toggle calendar</Button>
    </Fragment>;
};

export default DatePickerControlledCalendar;
