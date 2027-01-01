import React from "react";
"use client";
import { ComboBox, ComboBoxItem } from "../../_shared/react-aria-starter/ComboBox.jsx";
import { useState } from "react";
function ControlledComboBox() {
  let options = [
    { id: 1, name: "Aerospace" },
    { id: 2, name: "Mechanical" },
    { id: 3, name: "Civil" },
    { id: 4, name: "Biomedical" },
    { id: 5, name: "Nuclear" },
    { id: 6, name: "Industrial" },
    { id: 7, name: "Chemical" },
    { id: 8, name: "Agricultural" },
    { id: 9, name: "Electrical" }
  ];
  let [fieldState, setFieldState] = useState({
    value: null,
    inputValue: ""
  });
  let onChange = (id) => {
    setFieldState({
      inputValue: id == null ? "" : options.find((o) => o.id === id)?.name ?? "",
      value: id
    });
  };
  let onInputChange = (value) => {
    setFieldState((prevState) => ({
      inputValue: value,
      value: value === "" ? null : prevState.value
    }));
  };
  return <div>
      <ComboBox
    label="Engineering major"
    placeholder="Select a major"
    defaultItems={options}
    value={fieldState.value}
    inputValue={fieldState.inputValue}
    onChange={onChange}
    onInputChange={onInputChange}
  >

        {(item) => <ComboBoxItem>{item.name}</ComboBoxItem>}
      </ComboBox>
      <pre style={{ fontSize: 12 }}>
        Current selected major id: {fieldState.value}{"\n"}
        Current input text: {fieldState.inputValue}
      </pre>
    </div>;
}

export default ControlledComboBox;
