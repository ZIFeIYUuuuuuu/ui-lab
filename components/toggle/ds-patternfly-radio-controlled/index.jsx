import React from "react";
import { Fragment, useState } from "react";
import { Radio } from "@patternfly/react-core/dist/esm/components/Radio/Radio.js";
export const RadioControlled = () => {
  const [check1, setCheck1] = useState(false);
  const handleChange = () => {
    setCheck1(true);
  };
  return <Fragment>
      <Radio
    isChecked={check1}
    name="radio-1"
    onChange={handleChange}
    label="Controlled Radio"
    id="radio-controlled"
  />
    </Fragment>;
};

export default RadioControlled;
