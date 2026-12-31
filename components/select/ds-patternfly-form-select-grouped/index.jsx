import React from "react";
import { useState } from "react";
import { FormSelect } from "@patternfly/react-core/dist/esm/components/FormSelect/FormSelect.js";
import { FormSelectOption } from "@patternfly/react-core/dist/esm/components/FormSelect/FormSelectOption.js";
import { FormSelectOptionGroup } from "@patternfly/react-core/dist/esm/components/FormSelect/FormSelectOptionGroup.js";
export const FormSelectGrouped = () => {
  const [formSelectValue, setFormSelectValue] = useState("2");
  const onChange = (_event, value) => {
    setFormSelectValue(value);
  };
  const groups = [
    {
      groupLabel: "Group1",
      disabled: false,
      options: [
        { value: "1", label: "The first option", disabled: false },
        { value: "2", label: "Second option is selected by default", disabled: false }
      ]
    },
    {
      groupLabel: "Group2",
      disabled: false,
      options: [
        { value: "3", label: "The third option", disabled: false },
        { value: "4", label: "The fourth option", disabled: false }
      ]
    },
    {
      groupLabel: "Group3",
      disabled: true,
      options: [
        { value: "5", label: "The fifth option", disabled: false },
        { value: "6", label: "The sixth option", disabled: false }
      ]
    }
  ];
  return <FormSelect value={formSelectValue} onChange={onChange} aria-label="FormSelect Input">
      {groups.map((group, index) => <FormSelectOptionGroup isDisabled={group.disabled} key={index} label={group.groupLabel}>
          {group.options.map((option, i) => <FormSelectOption isDisabled={option.disabled} key={i} value={option.value} label={option.label} />)}
        </FormSelectOptionGroup>)}
    </FormSelect>;
};

export default FormSelectGrouped;
