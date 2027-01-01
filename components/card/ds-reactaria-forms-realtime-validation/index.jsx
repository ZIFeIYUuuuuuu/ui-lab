import React from "react";
"use client";
import { TextField } from "../../_shared/react-aria-starter/TextField.jsx";
import { useState } from "react";
function Example() {
  let [password, setPassword] = useState("");
  let error;
  if (password.length < 8) {
    error = "Password must be 8 characters or more.";
  } else if ((password.match(/[A-Z]/g) ?? []).length < 2) {
    error = "Password must include at least 2 upper case letters";
  } else if ((password.match(/[^a-z]/ig) ?? []).length < 2) {
    error = "Password must include at least 2 symbols.";
  }
  return <TextField
    label="Password"
    placeholder="Choose a password"
    isInvalid={!!error}
    errorMessage={error}
    value={password}
    onChange={setPassword}
  />;
}

export default Example;
