import React from "react";
"use client";
import { TextField } from "../../_shared/react-aria-starter/TextField.jsx";
import { useState } from "react";
function Example() {
  let [name, setName] = useState("");
  return <>
      <TextField
    label="Name"
    placeholder="Enter your full name"
    value={name}
    onChange={setName}
  />

      <p>Your name: {name}</p>
    </>;
}

export default Example;
