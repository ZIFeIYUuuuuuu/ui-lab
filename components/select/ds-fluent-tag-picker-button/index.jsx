import * as React from "react";
import { TagPicker, TagPickerList, TagPickerButton, TagPickerControl, TagPickerOption, TagPickerGroup } from "@fluentui/react-tag-picker";
import { Tag } from "@fluentui/react-tags";
import { Avatar } from "@fluentui/react-avatar";
import { Field } from "@fluentui/react-field";
const options = [
  "John Doe",
  "Jane Doe",
  "Max Mustermann",
  "Erika Mustermann",
  "Pierre Dupont",
  "Amelie Dupont",
  "Mario Rossi",
  "Maria Rossi"
];
export const Button = () => {
  const [selectedOptions, setSelectedOptions] = React.useState([]);
  const onOptionSelect = (e, data) => {
    if (data.value === "no-options") {
      return;
    }
    setSelectedOptions(data.selectedOptions);
  };
  const tagPickerOptions = options.filter((option) => !selectedOptions.includes(option));
  return <Field label="Select Employees" style={{ maxWidth: 400 }}>
      <TagPicker onOptionSelect={onOptionSelect} selectedOptions={selectedOptions}>
        <TagPickerControl>
          <TagPickerGroup aria-label="Selected Employees">
            {selectedOptions.map((option) => <Tag
    key={option}
    shape="rounded"
    media={<Avatar aria-hidden name={option} color="colorful" />}
    value={option}
  >
                {option}
              </Tag>)}
          </TagPickerGroup>
          <TagPickerButton aria-label="Select Employees" />
        </TagPickerControl>

        <TagPickerList>
          {tagPickerOptions.length > 0 ? tagPickerOptions.map((option) => <TagPickerOption
    secondaryContent="Microsoft FTE"
    media={<Avatar shape="square" aria-hidden name={option} color="colorful" />}
    value={option}
    key={option}
  >
                {option}
              </TagPickerOption>) : <TagPickerOption value="no-options">No options available</TagPickerOption>}
        </TagPickerList>
      </TagPicker>
    </Field>;
};

export default Button;
