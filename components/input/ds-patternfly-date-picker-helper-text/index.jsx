import React from "react";
import { DatePicker } from "@patternfly/react-core/dist/esm/components/DatePicker/DatePicker.js";
import { HelperText } from "@patternfly/react-core/dist/esm/components/HelperText/HelperText.js";
import { HelperTextItem } from "@patternfly/react-core/dist/esm/components/HelperText/HelperTextItem.js";
export const DatePickerHelperText = () => <DatePicker
  value="2020-03-05"
  helperText={<HelperText>
        <HelperTextItem>Select a date.</HelperTextItem>
      </HelperText>}
/>;

export default DatePickerHelperText;
