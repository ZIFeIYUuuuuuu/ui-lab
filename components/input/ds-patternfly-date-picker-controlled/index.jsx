import React from "react";
import { Fragment, useState } from "react";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
import { DatePicker } from "@patternfly/react-core/dist/esm/components/DatePicker/DatePicker.js";
import { Flex } from "@patternfly/react-core/dist/esm/layouts/Flex/Flex.js";
import { FlexItem } from "@patternfly/react-core/dist/esm/layouts/Flex/FlexItem.js";
export const DatePickerControlled = () => {
  const initialValue = "2020-03-17";
  const [value, setValue] = useState(initialValue);
  return <Fragment>
      <DatePicker value={value} onChange={(_event, value2) => setValue(value2)} />
      <br />
      <br />
      <Flex>
        <FlexItem>
          <Button onClick={() => setValue(initialValue)}>Reset date</Button>
        </FlexItem>
        <FlexItem>
          <Button onClick={() => setValue("")}>Clear date</Button>
        </FlexItem>
      </Flex>
    </Fragment>;
};

export default DatePickerControlled;
