import React from "react";
import { useState } from "react";
import { FormSelect } from "@patternfly/react-core/dist/esm/components/FormSelect/FormSelect.js";
import { FormSelectOption } from "@patternfly/react-core/dist/esm/components/FormSelect/FormSelectOption.js";
export const FormSelectBasic = () => {
  const [formSelectValue, setFormSelectValue] = useState("mrs");
  const onChange = (_event, value) => {
    setFormSelectValue(value);
  };
  const options = [
    { value: "please choose", label: "Select one", disabled: true },
    { value: "mr", label: "Mr", disabled: false },
    { value: "miss", label: "Miss", disabled: false },
    { value: "mrs", label: "Mrs", disabled: false },
    { value: "ms", label: "Ms", disabled: false },
    { value: "dr", label: "Dr", disabled: false },
    { value: "other", label: "Other", disabled: false }
  ];
  return <FormSelect value={formSelectValue} onChange={onChange} aria-label="FormSelect Input" ouiaId="BasicFormSelect">
      {options.map((option, index) => <FormSelectOption isDisabled={option.disabled} key={index} value={option.value} label={option.label} />)}
    </FormSelect>;
};

export default FormSelectBasic;
