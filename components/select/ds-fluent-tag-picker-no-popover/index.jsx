import * as React from "react";
import { TagPicker, TagPickerInput, TagPickerControl, TagPickerGroup } from "@fluentui/react-tag-picker";
import { Tag } from "@fluentui/react-tags";
import { Avatar } from "@fluentui/react-avatar";
import { Field } from "@fluentui/react-field";
export const NoPopover = () => {
  const [selectedOptions, setSelectedOptions] = React.useState([]);
  const [inputValue, setInputValue] = React.useState("");
  const onOptionSelect = (_, data) => {
    setSelectedOptions(data.selectedOptions);
  };
  const handleChange = (event) => {
    setInputValue(event.currentTarget.value);
  };
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && inputValue) {
      setInputValue("");
      setSelectedOptions((curr) => curr.includes(inputValue) ? curr : [...curr, inputValue]);
    }
  };
  return <Field label="Add Employees" style={{ maxWidth: 400 }}>
      <TagPicker noPopover onOptionSelect={onOptionSelect} selectedOptions={selectedOptions}>
        <TagPickerControl>
          <TagPickerGroup aria-label="Selected Employees">
            {selectedOptions.map((option, index) => <Tag
    key={index}
    shape="rounded"
    media={<Avatar aria-hidden name={option} color="colorful" />}
    value={option}
  >
                {option}
              </Tag>)}
          </TagPickerGroup>
          <TagPickerInput
    value={inputValue}
    onChange={handleChange}
    onKeyDown={handleKeyDown}
    aria-label="Add Employees"
  />
        </TagPickerControl>
      </TagPicker>
    </Field>;
};

export default NoPopover;
