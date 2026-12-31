import React from "react";
"use client";
import { ComboBox, ComboBoxItem } from "../../_shared/react-aria-starter/ComboBox.jsx";
import { useState } from "react";
function Example(props) {
  let [value, setValue] = useState("Kangaroo");
  return <div>
      <ComboBox
    {...props}
    label="Favorite Animal"
    placeholder="Select an animal"
    {...{ defaultSelectedKey: "kangaroo" }}
    inputValue={value}
    onInputChange={setValue}
  >

        <ComboBoxItem id="koala">Koala</ComboBoxItem>
        <ComboBoxItem id="kangaroo">Kangaroo</ComboBoxItem>
        <ComboBoxItem id="platypus">Platypus</ComboBoxItem>
        <ComboBoxItem id="eagle">Bald Eagle</ComboBoxItem>
        <ComboBoxItem id="bison">Bison</ComboBoxItem>
        <ComboBoxItem id="skunk">Skunk</ComboBoxItem>
      </ComboBox>
      <p>Current input value: {value}</p>
    </div>;
}

export default Example;
