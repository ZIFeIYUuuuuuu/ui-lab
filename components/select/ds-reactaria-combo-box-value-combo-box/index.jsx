import React from "react";
"use client";
import { ComboBox, ComboBoxItem } from "../../_shared/react-aria-starter/ComboBox.jsx";
import { useState } from "react";
function Example() {
  let [animal, setAnimal] = useState("bison");
  return <div>
      <ComboBox
    label="Favorite Animal"
    placeholder="Select an animal"
    value={animal}
    onChange={setAnimal}
  >

        <ComboBoxItem id="koala">Koala</ComboBoxItem>
        <ComboBoxItem id="kangaroo">Kangaroo</ComboBoxItem>
        <ComboBoxItem id="platypus" isDisabled>Platypus</ComboBoxItem>
        <ComboBoxItem id="eagle">Bald Eagle</ComboBoxItem>
        <ComboBoxItem id="bison">Bison</ComboBoxItem>
        <ComboBoxItem id="skunk">Skunk</ComboBoxItem>
      </ComboBox>
      <p>Current selection: {animal}</p>
    </div>;
}

export default Example;
