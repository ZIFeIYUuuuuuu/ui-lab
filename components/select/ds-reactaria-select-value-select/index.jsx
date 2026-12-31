import React from "react";
"use client";
import { Select, SelectItem } from "../../_shared/react-aria-starter/Select.jsx";
import { useState } from "react";
function Example(props) {
  let [animal, setAnimal] = useState("bison");
  return <>
      <Select
    {...props}
    label="Pick an animal"
    value={animal}
    onChange={setAnimal}
  >
        <SelectItem id="koala">Koala</SelectItem>
        <SelectItem id="kangaroo">Kangaroo</SelectItem>
        <SelectItem id="platypus" isDisabled>Platypus</SelectItem>
        <SelectItem id="eagle">Bald Eagle</SelectItem>
        <SelectItem id="bison">Bison</SelectItem>
        <SelectItem id="skunk">Skunk</SelectItem>
      </Select>
      <pre style={{ fontSize: 12 }}>Current selection: {JSON.stringify(animal)}</pre>
    </>;
}

export default Example;
